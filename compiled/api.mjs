const roles = ['user', 'recycler', 'worker', 'organization', 'admin'];
const statuses = ['requested', 'accepted', 'assigned', 'scheduled', 'collected', 'completed', 'cancelled'];
const challengeIds = ['plastic-free', 'green-commute', 'recycle-10', 'plant-protect'];
function fail(message, status = 400) { throw Object.assign(new Error(message), { status }); }
const txt = (v, max = 2000) => String(v ?? '').trim().slice(0, max);
const required = (v, label, max = 2000) => { const x = txt(v, max); if (!x)
    fail(label + ' is required'); return x; };
const imageURL = (v) => { const x = txt(v, 1000); if (x && !/^https:\/\//.test(x) && !/^\/api\/images\//.test(x))
    fail('Use an HTTPS image URL or upload a picture'); return x; };
const json = (v, status = 200) => Response.json(v, { status, headers: { 'Cache-Control': 'no-store' } });
const cleanDoc = (r) => { if (!r)
    return null; const { _id, ...x } = r; return { ...x, _id: x.id || String(_id), id: x.id || String(_id) }; };
export async function handle(req, env) {
    try {
        const url = new URL(req.url), path = url.pathname.replace(/^\/api\/?/, '').replace(/\/$/, ''), parts = path.split('/'), method = req.method;
        const db = env.DB;
        if (!db)
            fail('Database is unavailable', 503);
        const users = db.collection('users'), items = db.collection('items'), likes = db.collection('likes'), carts = db.collection('carts'), challenges = db.collection('challenges');
        const item = async (id, kind) => { const r = await items.findOne({ id, ...(kind ? { kind } : {}) }); if (!r)
            fail('Record not found', 404); return cleanDoc(r); };
        const add = async (kind, owner, data, ref = null) => { const x = { ...data, id: crypto.randomUUID(), kind, owner, ref, createdAt: new Date().toISOString() }; await items.insertOne(x); return cleanDoc(x); };
        const update = async (id, data) => { const keep = { ...data }; delete keep._id; await items.updateOne({ id }, { $set: keep }); };
        const list = async (kind) => (await items.find({ kind }).sort({ createdAt: -1 }).limit(500).toArray()).map(cleanDoc);
        const publicUser = (u) => u ? cleanDoc({ id: u.id, name: u.name, email: u.email, accountType: u.role, suspended: !!u.suspended, createdAt: u.createdAt, ...(u.data || {}) }) : null;
        const userById = async (id) => publicUser(await users.findOne({ id }));
        const brief = async (id) => { const u = await userById(id); return u ? { _id: u.id, id: u.id, name: u.name, accountType: u.accountType } : null; };
        const identity = req.headers.get('oai-authenticated-user-id');
        const current = identity ? await users.findOne({ id: identity }) : null;
        const auth = () => { if (!identity)
            fail('Please sign in', 401); if (!current)
            fail('Please log in', 401); if (current.suspended)
            fail('This account has been suspended', 403); return publicUser(current); };
        const admin = () => { const u = auth(); if (u.accountType !== 'admin')
            fail('Admins only', 403); return u; };
        if (!['GET', 'HEAD'].includes(method)) {
            const origin = req.headers.get('origin');
            if (origin && origin !== url.origin)
                fail('Invalid request origin', 403);
            if (req.headers.get('sec-fetch-site') === 'cross-site')
                fail('Cross-site write blocked', 403);
        }
        let b = {};
        if (!['GET', 'HEAD'].includes(method) && !path.startsWith('uploads')) {
            if (Number(req.headers.get('content-length')) > 100000)
                fail('Request too large', 413);
            try {
                const raw = await req.text();
                if (raw.length > 100000)
                    fail('Request too large', 413);
                b = raw ? JSON.parse(raw) : {};
            }
            catch (e) {
                if (e.status)
                    throw e;
                fail('Invalid JSON');
            }
        }
        const enriched = async (x, kind) => {
            if (kind === 'posts') {
                const cs = (await items.find({ kind: 'comments', ref: x.id }).sort({ createdAt: 1 }).toArray()).map(cleanDoc);
                return { ...x, author: await brief(x.owner), likes: (await likes.find({ post: x.id }).toArray()).map((r) => r.user), comments: await Promise.all(cs.map(async (r) => ({ ...r, user: await brief(r.owner) }))) };
            }
            if (kind === 'products')
                return { ...x, seller: await brief(x.owner) };
            if (kind === 'recyclers')
                return { ...x, owner: await brief(x.owner) };
            if (kind === 'pickups') {
                const rec = await items.findOne({ id: x.ref, kind: 'recyclers' });
                return { ...x, user: await userById(x.owner), recycler: rec ? { ...cleanDoc(rec), owner: rec.owner } : null };
            }
            return x;
        };
        const impact = async (id) => { const match = { kind: 'pickups', status: 'completed' }; if (id)
            match.owner = id; const rows = await items.aggregate([{ $match: match }, { $group: { _id: null, kg: { $sum: '$kg' } } }]).toArray(); const kg = Math.round(Number(rows[0]?.kg || 0) * 100) / 100; return { recycledKg: kg, co2Avoided: Math.round(kg * 150) / 100, waterSaved: kg * 20, trees: Math.round(kg * 5) / 100 }; };
        const me = async (u) => ({ ...u, impact: await impact(u.id), activity: { posts: await items.countDocuments({ kind: 'posts', owner: u.id }), pickups: await items.countDocuments({ kind: 'pickups', owner: u.id }), completedPickups: await items.countDocuments({ kind: 'pickups', owner: u.id, status: 'completed' }) } });
        if (path === 'health')
            return json({ success: true, message: 'EcoCircle API is running', database: 'mongodb-connected' });
        if (path === 'auth/me' && method === 'GET') {
            if (!identity || !current)
                fail('Please log in', 401);
            const u = await userById(identity);
            if (u.suspended)
                fail('This account has been suspended', 403);
            return json({ user: await me(u) });
        }
        if (path === 'auth/me' && method === 'PATCH') {
            const u = auth();
            const data = { ...(current.data || {}) };
            for (const k of ['phone', 'location', 'bio', 'service'])
                if (b[k] !== undefined)
                    data[k] = txt(b[k], 500);
            if (Array.isArray(b.interests))
                data.interests = b.interests.slice(0, 20).map((x) => txt(x, 50));
            const role = current.role === 'admin' ? 'admin' : (['user', 'recycler', 'worker', 'organization'].includes(b.accountType) ? b.accountType : current.role);
            await users.updateOne({ id: u.id }, { $set: { name: b.name ? required(b.name, 'Name', 100) : u.name, data, role } });
            return json({ user: await me(await userById(u.id)) });
        }
        if (path === 'uploads' && method === 'POST') {
            const u = auth();
            const form = await req.formData(), file = form.get('file');
            if (!file || typeof file === 'string' || file.size > 5 * 1024 * 1024)
                fail('Choose an image up to 5 MB');
            if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type))
                fail('Choose JPG, PNG, WebP or GIF');
            const bytes = new Uint8Array(await file.arrayBuffer());
            const valid = file.type === 'image/jpeg' ? bytes[0] === 255 && bytes[1] === 216 : file.type === 'image/png' ? bytes[0] === 137 && bytes[1] === 80 : file.type === 'image/gif' ? String.fromCharCode(...bytes.slice(0, 3)) === 'GIF' : String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF';
            if (!valid)
                fail('Invalid image');
            const key = crypto.randomUUID();
            await env.BUCKET.put(key, bytes, { httpMetadata: { contentType: file.type }, customMetadata: { owner: u.id } });
            return json({ url: '/api/images/' + key }, 201);
        }
        if (parts[0] === 'images' && method === 'GET') {
            if (!/^[\w-]+$/.test(parts[1]))
                fail('Not found', 404);
            const f = await env.BUCKET.get(parts[1]);
            if (!f)
                fail('Image not found', 404);
            return new Response(f.body, { headers: { 'Content-Type': f.httpMetadata?.contentType || 'image/png', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, max-age=3600' } });
        }
        if (path === 'workers' && method === 'GET')
            return json((await users.find({ role: 'worker', suspended: { $ne: true } }).toArray()).map((r) => { const u = publicUser(r); return { _id: u.id, name: u.name, service: u.service || 'Repair and upcycling', location: u.location, bio: u.bio, email: u.email }; }));
        if (path === 'challenges' && method === 'GET') {
            const u = auth();
            return json((await challenges.find({ user: u.id }).toArray()).map((r) => ({ challenge: r.challenge, status: r.status })));
        }
        if (parts[0] === 'challenges' && method === 'POST') {
            const u = auth();
            if (!challengeIds.includes(parts[1]) || !['joined', 'completed', 'left'].includes(b.status))
                fail('Invalid challenge');
            if (b.status === 'left')
                await challenges.deleteOne({ user: u.id, challenge: parts[1] });
            else
                await challenges.updateOne({ user: u.id, challenge: parts[1] }, { $set: { status: b.status } }, { upsert: true });
            return json({ success: true });
        }
        if (parts[0] === 'cart') {
            const u = auth();
            if (method === 'GET') {
                const rows = await carts.find({ user: u.id }).toArray();
                return json(await Promise.all(rows.map(async (r) => ({ product: await enriched(await item(r.product, 'products'), 'products'), quantity: r.quantity }))));
            }
            if (method === 'DELETE') {
                await carts.deleteOne({ user: u.id, product: parts[1] });
                return json({ success: true });
            }
            if (method === 'POST') {
                const p = await item(required(b.product, 'Product'), 'products');
                if (p.owner === u.id)
                    fail('You cannot order your own product');
                const n = Number(b.quantity || 1);
                if (!Number.isInteger(n) || n < 1 || n > p.quantity)
                    fail('Not enough stock');
                await carts.updateOne({ user: u.id, product: p.id }, { $set: { quantity: n } }, { upsert: true });
                return json({ success: true });
            }
        }
        if (parts[0] === 'orders') {
            const u = auth();
            if (method === 'GET')
                return json((await items.find({ kind: 'orders', $or: [{ owner: u.id }, { ref: u.id }] }).sort({ createdAt: -1 }).toArray()).map(cleanDoc));
            if (method === 'POST' && parts.length === 1) {
                const p = await item(required(b.product, 'Product'), 'products');
                if (p.owner === u.id)
                    fail('You cannot order your own product');
                const qty = Number(b.quantity || 1), address = required(b.address, 'Delivery address', 500);
                if (!Number.isInteger(qty) || qty < 1 || qty > 100)
                    fail('Invalid quantity');
                const stock = await items.findOneAndUpdate({ id: p.id, kind: 'products', quantity: { $gte: qty } }, { $inc: { quantity: -qty } }, { returnDocument: 'after' });
                if (!stock)
                    fail('This product is out of stock', 409);
                const data = { productId: p.id, name: p.name, price: p.price, quantity: qty, total: p.price * qty, address: p.address || address, timeSlot: p.availability || txt(b.timeSlot, 60), collectionDate: txt(b.collectionDate, 10), sellerName: (await brief(p.owner))?.name, buyerName: u.name, status: 'requested', payment: 'Arrange directly with seller; no online payment collected' };
                let order;
                try {
                    order = await add('orders', u.id, data, p.owner);
                }
                catch (e) {
                    await items.updateOne({ id: p.id }, { $inc: { quantity: qty } });
                    throw e;
                }
                await carts.deleteOne({ user: u.id, product: p.id });
                return json(order, 201);
            }
            if (method === 'PATCH') {
                const order = await item(parts[1], 'orders');
                const seller = order.ref === u.id;
                if (!seller && order.owner !== u.id)
                    fail('Not allowed', 403);
                if (b.status === 'coming') {
                    if (order.owner !== u.id || order.status !== 'accepted')
                        fail('Only the buyer of an accepted order can announce arrival', 403);
                    const changed = await items.updateOne({ id: order.id, status: 'accepted' }, { $set: { coming: true } });
                    if (!changed.matchedCount)
                        fail('Refresh this order', 409);
                    return json({ success: true });
                }
                const target = b.status;
                if (!['accepted', 'completed', 'cancelled'].includes(target) || (!seller && target !== 'cancelled'))
                    fail('Not allowed', 403);
                if (['completed', 'cancelled'].includes(order.status))
                    fail('This order is already closed');
                if (target === 'completed' && order.status !== 'accepted')
                    fail('Accept the order first');
                const result = await items.updateOne({ id: order.id, kind: 'orders', status: order.status }, { $set: { status: target } });
                if (!result.modifiedCount)
                    fail('Order changed; refresh and try again', 409);
                if (target === 'cancelled')
                    await items.updateOne({ id: order.productId, kind: 'products' }, { $inc: { quantity: order.quantity } });
                return json({ ...order, status: target });
            }
        }
        if (parts[0] === 'admin') {
            const u = admin(), kind = parts[1], id = parts[2];
            if (kind === 'stats') {
                const us = (await users.find({}).sort({ createdAt: -1 }).toArray()).map(publicUser), rs = await list('recyclers'), ps = await list('pickups');
                const by = (a, k) => a.reduce((o, x) => (o[x[k]] = (o[x[k]] || 0) + 1, o), {});
                return json({ totals: { users: us.length, posts: (await items.countDocuments({ kind: 'posts' })), products: (await items.countDocuments({ kind: 'products' })), recyclers: rs.length, verifiedRecyclers: rs.filter((x) => x.verified).length, pendingRecyclers: rs.filter((x) => !x.verified).length, pickups: ps.length }, usersByRole: by(us, 'accountType'), pickupsByStatus: by(ps, 'status'), impact: await impact(), recentUsers: us.slice(0, 5) });
            }
            if (kind === 'users') {
                if (method === 'GET') {
                    const search = (url.searchParams.get('search') || '').toLowerCase(), role = url.searchParams.get('role');
                    return json((await users.find({}).sort({ createdAt: -1 }).toArray()).map(publicUser).filter((x) => (!role || x.accountType === role) && (!search || (x.name + ' ' + x.email).toLowerCase().includes(search))));
                }
                const target = await users.findOne({ id });
                if (!target)
                    fail('User not found', 404);
                if (method === 'PATCH') {
                    if (id === u.id && (b.suspended === true || (b.accountType && b.accountType !== 'admin')))
                        fail('You cannot demote or suspend yourself');
                    if (b.accountType && !roles.includes(b.accountType))
                        fail('Invalid role');
                    await users.updateOne({ id }, { $set: { role: b.accountType || target.role, suspended: typeof b.suspended === 'boolean' ? b.suspended : !!target.suspended } });
                    return json(await userById(id));
                }
                if (method === 'DELETE') {
                    if (id === u.id)
                        fail('You cannot delete yourself');
                    const ownedRecyclers = (await items.find({ kind: 'recyclers', owner: id }, { projection: { id: 1 } }).toArray()).map((x) => x.id), ownedPosts = (await items.find({ kind: 'posts', owner: id }, { projection: { id: 1 } }).toArray()).map((x) => x.id), ownedProducts = (await items.find({ kind: 'products', owner: id }, { projection: { id: 1 } }).toArray()).map((x) => x.id);
                    await items.deleteMany({ $or: [{ owner: id }, { kind: 'pickups', ref: { $in: ownedRecyclers } }, { kind: 'comments', ref: { $in: ownedPosts } }] });
                    await likes.deleteMany({ $or: [{ user: id }, { post: { $in: ownedPosts } }] });
                    await carts.deleteMany({ $or: [{ user: id }, { product: { $in: ownedProducts } }] });
                    await challenges.deleteMany({ user: id });
                    await users.deleteOne({ id });
                    return json({ success: true });
                }
            }
            if (['posts', 'products', 'recyclers', 'pickups'].includes(kind)) {
                if (method === 'GET')
                    return json(await Promise.all((await list(kind)).map((x) => enriched(x, kind))));
                const x = await item(id, kind);
                if (method === 'DELETE') {
                    if (kind === 'products' && (await items.countDocuments({ kind: 'orders', productId: id, status: { $nin: ['completed', 'cancelled'] } })))
                        fail('Complete or cancel open orders before deleting this product');
                    await items.deleteMany({ $or: [{ id }, { ref: id, kind: { $in: ['comments', 'pickups'] } }] });
                    await likes.deleteMany({ post: id });
                    await carts.deleteMany({ product: id });
                    return json({ success: true });
                }
                if (kind === 'recyclers' && method === 'PATCH') {
                    const patch = {};
                    if (typeof b.verified === 'boolean')
                        patch.verified = b.verified;
                    if (b.rating !== undefined) {
                        if (!Number.isFinite(Number(b.rating)) || b.rating < 0 || b.rating > 5)
                            fail('Rating must be 0–5');
                        patch.rating = Number(b.rating);
                    }
                    await items.updateOne({ id, kind }, { $set: patch });
                    return json(await enriched(await item(id, kind), kind));
                }
                if (kind !== 'pickups')
                    fail('Unsupported action', 405);
            }
            else
                fail('Route not found', 404);
        }
        const isAdminPickup = parts[0] === 'admin' && parts[1] === 'pickups';
        const kind = isAdminPickup ? 'pickups' : parts[0], id = isAdminPickup ? parts[2] : parts[1];
        if (['posts', 'products', 'recyclers', 'pickups'].includes(kind)) {
            if (method === 'GET') {
                if (kind === 'pickups') {
                    const u = auth();
                    let rows = await list(kind);
                    if (id === 'incoming') {
                        const own = (await items.find({ kind: 'recyclers', owner: u.id }, { projection: { id: 1 } }).toArray()).map((r) => r.id);
                        rows = rows.filter((r) => own.includes(r.ref));
                    }
                    else
                        rows = rows.filter((r) => r.owner === u.id);
                    return json(await Promise.all(rows.map((x) => enriched(x, kind))));
                }
                if (kind === 'recyclers' && id === 'mine') {
                    const u = auth();
                    return json((await list(kind)).filter((r) => r.owner === u.id));
                }
                if (id)
                    return json(await enriched(await item(id, kind), kind));
                let rows = await list(kind);
                const category = url.searchParams.get('category');
                if (category)
                    rows = rows.filter((x) => x.category === category);
                return json(await Promise.all(rows.map((x) => enriched(x, kind))));
            }
            const u = auth();
            if (kind === 'posts' && id && method === 'POST') {
                await item(id, kind);
                if (parts[2] === 'like') {
                    if (b.liked === false)
                        await likes.deleteOne({ post: id, user: u.id });
                    else
                        await likes.updateOne({ post: id, user: u.id }, { $setOnInsert: { post: id, user: u.id } }, { upsert: true });
                }
                else if (parts[2] === 'comments')
                    await add('comments', u.id, { text: required(b.text, 'Comment', 2000) }, id);
                else
                    fail('Route not found', 404);
                return json(await enriched(await item(id, kind), kind));
            }
            if (method === 'POST' && !id) {
                let data = {}, ref = null;
                if (kind === 'posts')
                    data = { caption: required(b.caption, 'Caption', 5000), image: imageURL(b.image), category: txt(b.category || 'General', 60) };
                if (kind === 'products') {
                    const price = Number(b.price), quantity = Number(b.quantity || 1);
                    if (!Number.isFinite(price) || price < 0 || price > 10000000 || !Number.isInteger(quantity) || quantity < 1 || quantity > 10000)
                        fail('Enter a valid price and stock quantity');
                    data = { name: required(b.name, 'Product name', 150), price, quantity, image: imageURL(b.image), description: txt(b.description), category: txt(b.category, 60), listingType: ['Recycle', 'Reuse', 'Lend', 'Resell'].includes(b.listingType) ? b.listingType : 'Resell', material: txt(b.material, 100), address: txt(b.address, 500), availability: txt(b.availability, 60) };
                }
                if (kind === 'recyclers') {
                    if (!['admin', 'recycler', 'organization'].includes(u.accountType))
                        fail('Recycler or organization account required', 403);
                    data = { businessName: required(b.businessName, 'Business name', 150), location: required(b.location, 'Location', 300), phone: txt(b.phone, 30), hours: txt(b.hours, 100), description: txt(b.description), materials: Array.isArray(b.materials) ? b.materials.slice(0, 20).map((v) => txt(v, 50)) : [], verified: false, rating: 0 };
                }
                if (kind === 'pickups') {
                    const r = await item(required(b.recycler, 'Recycler'), 'recyclers');
                    if (!r.verified)
                        fail('This recycler is awaiting admin verification');
                    const quantity = required(b.quantity, 'Quantity', 40);
                    const match = quantity.match(/^\s*(\d+(?:\.\d+)?)\s*(kg|g|grams?|kilograms?|tonnes?|tons?)?\s*$/i);
                    if (!match)
                        fail('Enter a quantity such as 5 kg or 500 g');
                    let kg = Number(match[1]);
                    if (/^g/i.test(match[2] || ''))
                        kg /= 1000;
                    if (/^ton/i.test(match[2] || ''))
                        kg *= 1000;
                    if (!Number.isFinite(kg) || kg <= 0 || kg > 5000)
                        fail('Quantity must be between 0 and 5000 kg');
                    const date = required(b.date, 'Date', 10);
                    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < new Date(Date.now() - 86400000).toISOString().slice(0, 10))
                        fail('Choose a current or future date');
                    if (!Array.isArray(b.materials) || !b.materials.length)
                        fail('Choose a material');
                    data = { materials: b.materials.map((v) => txt(v, 50)), quantity, kg, address: required(b.address, 'Address', 500), date, time: required(b.time, 'Time', 10), status: 'requested' };
                    ref = r.id;
                }
                return json(await enriched(await add(kind, u.id, data, ref), kind), 201);
            }
            const x = await item(id, kind);
            if (kind === 'pickups' && method === 'PATCH') {
                const r = await item(x.ref, 'recyclers'), manager = u.accountType === 'admin' || r.owner === u.id;
                if (!manager && x.owner !== u.id)
                    fail('Not allowed', 403);
                if (!statuses.includes(b.status) || (!manager && b.status !== 'cancelled'))
                    fail('Not allowed', 403);
                const transitions = { requested: ['accepted', 'cancelled'], accepted: ['assigned', 'scheduled', 'collected', 'cancelled'], assigned: ['scheduled', 'collected', 'cancelled'], scheduled: ['collected', 'cancelled'], collected: ['completed'], completed: [], cancelled: [] };
                if (!transitions[x.status]?.includes(b.status))
                    fail('Invalid status transition from ' + x.status + ' to ' + b.status);
                const result = await items.updateOne({ id, kind, status: x.status }, { $set: { status: b.status } });
                if (!result.modifiedCount)
                    fail('Request changed; refresh and retry', 409);
                return json(await enriched({ ...x, status: b.status }, kind));
            }
            if (x.owner !== u.id && u.accountType !== 'admin')
                fail('Not allowed', 403);
            if (kind === 'recyclers' && method === 'PUT') {
                const patch = { verified: false };
                for (const k of ['businessName', 'location', 'phone', 'hours', 'description'])
                    if (b[k] !== undefined)
                        patch[k] = txt(b[k]);
                if (b.materials)
                    patch.materials = b.materials.slice(0, 20).map((v) => txt(v, 50));
                await items.updateOne({ id, kind }, { $set: patch });
                return json(await item(id, kind));
            }
            if (method === 'DELETE') {
                if (kind === 'products' && (await items.countDocuments({ kind: 'orders', productId: id, status: { $nin: ['completed', 'cancelled'] } })))
                    fail('Complete or cancel open orders first');
                await items.deleteMany({ $or: [{ id }, { ref: id, kind: 'comments' }] });
                await likes.deleteMany({ post: id });
                await carts.deleteMany({ product: id });
                return json({ success: true });
            }
        }
        fail('Route not found', 404);
    }
    catch (e) {
        console.error('API:', e?.message || e);
        return json({ message: e.status ? e.message : 'Something went wrong. Please try again.' }, e.status || 500);
    }
}

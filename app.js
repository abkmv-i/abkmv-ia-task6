export default function (express, bodyParser, createReadStream, crypto, http) {
    const app = express();
    
    app.use((req, res, next) => {
        res.setHeader("Access-Control-Allow-Origin", "*");
        res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,OPTIONS,DELETE");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type,Accept,x-test,ngrok-skip-browser-warning,Access-Control-Allow-Headers");
        res.setHeader("Access-Control-Max-Age", "86400");
        res.type("text/plain");
    
        if (req.method === "OPTIONS") {
            return res.status(204).end();
        }
    
        next();
    });

    app.use(bodyParser.urlencoded({ extended: false }));
    app.use(bodyParser.json());
    app.get('/login/', (req, res) => res.send('abkmv_ia'));
    app.get('/code/', (req, res, next) => {
        const stream = createReadStream(decodeURIComponent(import.meta.url.substring(7)));
        stream.on('error', next);
        stream.pipe(res);
    });
    app.get('/sha1/:input/', (req, res) => {
        res.send(crypto.createHash('sha1').update(req.params.input).digest('hex'));
    });
    const requestHandler = (req, res) => {
        const addr = req.query.addr || req.body?.addr;
        let url;
        try {
            if (typeof addr !== 'string') throw new Error();
            url = new URL(addr);
            if (url.protocol !== 'http:' || url.hostname !== 'node-server.online' || url.port || url.username || url.password) throw new Error();
        } catch {
            return res.status(400).send('Invalid or disallowed address');
        }
        const fail = () => {
            if (!res.headersSent) res.status(502).send('Request error');
        };
        const request = http.get(url, response => {
            let size = 0;
            const chunks = [];
            response.on('data', chunk => {
                size += chunk.length;
                if (size > 1000000) {
                    fail();
                    response.destroy();
                    request.destroy();
                } else chunks.push(chunk);
            });
            response.on('error', fail);
            response.on('aborted', fail);
            response.on('end', () => {
                if (!res.headersSent) res.send(Buffer.concat(chunks).toString('utf8'));
            });
        });
        request.setTimeout(10000, () => { fail(); request.destroy(); });
        request.on('error', fail);
    };
    app.get('/req/', requestHandler);
    app.post('/req/', requestHandler);
    app.all('*', (req, res) => res.send('abkmv_ia'));
    return app;
}

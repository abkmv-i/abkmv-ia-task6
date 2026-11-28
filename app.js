
export default function (express, bodyParser, createReadStream, crypto, http) {
    const app = express();

    app.enable('strict routing');

    app.use((req, res, next) => {
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,OPTIONS,DELETE');
        res.setHeader('Access-Control-Allow-Headers', req.headers['access-control-request-headers'] || 'Content-Type,Accept');
        res.type('text/plain');
        next();
    });

    app.use(bodyParser.urlencoded({ extended: false }));
    app.use(bodyParser.json());

    app.get('/login/', (req, res) => {
        res.send('abkmv_ia');
    });

    app.get('/code/', (req, res) => {
        createReadStream(import.meta.url.substring(7)).pipe(res);
    });

    app.get('/sha1/:input/', (req, res) => {
        res.send(crypto.createHash('sha1').update(req.params.input).digest('hex'));
    });

    const requestHandler = (req, res) => {
        const addr = req.query.addr || (req.body && req.body.addr);

        let url;

        try {
            url = new URL(addr);

            if (url.protocol !== 'http:' ||
                url.hostname !== 'node-server.online' ||
                url.port || url.username || url.password) {
                return res.status(400).send('Invalid address');
            }
        } catch {
            return res.status(400).send('Invalid address');
        }

        const request = http.get(addr, response => {
            let data = '';

            response.on('data', chunk => {
                data += chunk;
            });

            response.on('end', () => {
                res.send(data);
            });
        });

        request.on('error', () => {
            res.status(502).send('Request error');
        });
    };

    app.get('/req/', requestHandler);
    app.post('/req/', requestHandler);

    app.all('*', (req, res) => {
        res.send('abkmv_ia');
    });

    return app;
}

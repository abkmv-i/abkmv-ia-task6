
export default function appSrc(express, bodyParser, createReadStream, crypto, http) {
    const app = express();
    app.disable('etag');
    
    app.use((req, res, next) => {
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,OPTIONS,DELETE');
        res.setHeader('Access-Control-Allow-Headers', req.headers['access-control-request-headers'] || 'Content-Type,Accept');
        res.setHeader('Content-Type', 'text/plain; charset=UTF-8');
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
    
        delete req.headers['if-none-match'];
        delete req.headers['if-modified-since'];
    
        next();
    });


    app.use(bodyParser.urlencoded({ extended: true }));
    app.use(bodyParser.json());

    app.get('/login/', (req, res) => {
        res.send('abkmv_ia');
    });

    app.get('/code/', (req, res) => {
        createReadStream(import.meta.url.substring(7)).pipe(res);
    });

    app.get('/sha1/:input/', (req, res) => {
        res.send(
            crypto.createHash('sha1')
                .update(req.params.input)
                .digest('hex')
        );
    });

    function getResource(addr, res) {
        let url;

        try {
            url = new URL(addr);
        } catch {
            return res.status(400).send('Invalid address');
        }

        if (url.protocol !== 'http:' ||
            url.hostname !== 'node-server.online' ||
            url.port || url.username || url.password) {
            return res.status(400).send('Invalid address');
        }

        const request = http.get(addr, response => {
            let result = '';

            response.on('data', chunk => {
                result += chunk;
                if (result.length > 1000000) {
                    response.destroy();
                    if (!res.headersSent) {
                        res.status(502).send('Response too large');
                    }
                }
            });

            response.on('end', () => {
                if (!res.headersSent) {
                    res.send(result);
                }
            });
        });

        if (request) {
            request.on('error', () => {
                if (!res.headersSent) {
                    res.status(502).send('Request error');
                }
            });
        }
    }

    app.get('/req/', (req, res) => {
        getResource(req.query.addr, res);
    });

    app.post('/req/', (req, res) => {
        getResource(req.body.addr, res);
    });

    app.all('*', (req, res) => {
        res.send('abkmv_ia');
    });

    return app;
}


import express from 'express';
import bodyParser from 'body-parser';
import { createReadStream } from 'fs';
import crypto from 'crypto';
import http from 'http';
import appSrc from './app.js';

const app = appSrc(express, bodyParser, createReadStream, crypto, http);

const server = http.createServer(app);

server.prependListener('request', (req, res) => {
    process.stdout.write(`${req.method} ${req.url}\n`);

    res.on('finish', () => {
        process.stdout.write(`STATUS: ${res.statusCode}\n`);
    });
});

server.listen(process.env.PORT);

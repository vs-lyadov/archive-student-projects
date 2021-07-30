const express  = require('express');
const config   = require('config');
const mongoose = require('mongoose');
const chalk    = require('chalk');

const log = console.log;

const app = express();

app.use('/api/auth', require('./routes/auth.routes'));

async function start() {
    try {
        await mongoose.connect(config.get('mongoUrl'), {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            useCreateIndex: true
        });
        app.listen(config.get('port'), () => log(chalk.green("Server has been started...")));
    }catch (e) {
        log(chalk.red(`Server Error: ${e.message}.`));
        process.exit(1);
    }
}

start();


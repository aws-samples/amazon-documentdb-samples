const { MongoClient } = require('mongodb');
const { SecretsManagerClient, GetSecretValueCommand } = require('@aws-sdk/client-secrets-manager');

const CA_FILE = '/opt/nodejs/global-bundle.pem';
const SECRET_ID = 'Blog-DocdbSecret';

const secretsManager = new SecretsManagerClient({});

// Reuse the client across warm invocations instead of opening a new connection each time.
let clientPromise;

exports.handler = async function(event, context) {
    console.log("Received event", JSON.stringify(event));
    console.log("event.info.fieldName is:", event.info.fieldName);

    const client = await getClient();
    const collection = client.db('friends').collection('friendsEpisodes');

    switch (event.info.fieldName) {
        case "getEpisode":
            return await collection.findOne(event.arguments);
        case "allEpisodes":
            return await collection.find().toArray();
    }
};

async function getSecretValue() {
    const secret = await secretsManager.send(new GetSecretValueCommand({ SecretId: SECRET_ID }));
    return JSON.parse(secret.SecretString);
}

function getClient() {
    if (!clientPromise) {
        clientPromise = connectToDB().catch((err) => {
            clientPromise = undefined;
            throw err;
        });
    }
    return clientPromise;
}

async function connectToDB() {
    const credentials = await getSecretValue();
    const DB_USERNAME = encodeURIComponent(credentials['username']);
    const DB_PASSWORD = encodeURIComponent(credentials['password']);
    const DB_HOST = credentials['host'];
    const DB_PORT = credentials['port'];
    const DB_URL = `mongodb://${DB_USERNAME}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/?retryWrites=false`;

    return await MongoClient.connect(DB_URL, {
        tls: true,
        tlsCAFile: CA_FILE
    });
}

import config from "../config.json";
import mqtt from "mqtt";

const receiveClient = mqtt.connect(config.receive.url, {
    username: config.receive.username,
    password: config.receive.password,
});

const sendClient = mqtt.connect(config.send.url, {
    username: config.send.username,
    password: config.send.password,
});

receiveClient.on("connect", () => {
    for (const topic of Object.keys(config.topics)) {
        receiveClient.subscribe(topic, (err) => {
            if (err) {
                console.error(err);
            } else {
                console.log(`Subscribed to ${config.receive.url}/${topic}`);
            }
        });
    }
});

receiveClient.on("error", console.error);

sendClient.on("connect", () => {
    for (const topic of Object.values(config.topics)) {
        console.log(`Publishing to ${config.send.url}/${topic}`);
    }
});

sendClient.on("error", console.error);

receiveClient.on("message", (topic, message) => {
    if (config.debug) {
        console.log(`Received message on ${topic}: ${message.toString()}`);
    }
    const sendTopic = config.topics[topic as keyof typeof config.topics];
    if (sendTopic) {
        sendClient.publish(sendTopic, message)
    } else {
        console.error(`No send topic configured for ${topic}`);
    }
});

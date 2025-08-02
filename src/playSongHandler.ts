import {PublishCommand, SNSClient} from "@aws-sdk/client-sns";
import {EventBridgeEvent} from "aws-lambda";


const snsClient = new SNSClient({});

export const handler = async (event: EventBridgeEvent<string, string>) => {
    console.log(JSON.stringify(event));

    const {} = event["detail-type"];

    const topicArn = process.env.SNS_TOPIC_ARN!;
    await snsClient.send(new PublishCommand({
        TopicArn: topicArn,
        Subject: "Plat song",
        Message: `I'ts time to play ${song} by ${artist}`
    }));

    return {

    }
}
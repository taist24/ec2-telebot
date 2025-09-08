import {
  EC2Client,
  StartInstancesCommand,
  StopInstancesCommand,
  DescribeInstancesCommand,
} from "@aws-sdk/client-ec2";
import axios from "axios";

// Environment variables
const TELEGRAM_TOKEN = process.env.TELEGRAM_TOKEN;
const INSTANCE_ID = process.env.INSTANCE_ID;
const REGION = process.env.REGION;
const ALLOWED_USERS = process.env.ALLOWED_USERS
  ? process.env.ALLOWED_USERS.split(",")
  : [];

const ec2Client = new EC2Client({ region: REGION });

async function sendTelegramMessage(chatId, text) {
  const url = `https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`;
  await axios.post(url, { chat_id: chatId, text });
}

function isAuthorized(userId) {
  return ALLOWED_USERS.length === 0 || ALLOWED_USERS.includes(String(userId));
}

export const handler = async (event) => {
  try {
    const body = JSON.parse(event.body);
    const message = body.message;
    if (!message) return { statusCode: 200, body: "No message" };

    const chatId = message.chat.id;
    const userId = message.from.id;
    const command = message.text;

    if (!isAuthorized(userId)) {
      await sendTelegramMessage(
        chatId,
        "🚫 You are not authorized to use this bot."
      );
      return { statusCode: 200, body: "Unauthorized" };
    }

    switch (command) {
      case "/start":
        await ec2Client.send(
          new StartInstancesCommand({ InstanceIds: [INSTANCE_ID] })
        );
        await sendTelegramMessage(chatId, "✅ EC2 instance starting...");
        break;

      case "/stop":
        await ec2Client.send(
          new StopInstancesCommand({ InstanceIds: [INSTANCE_ID] })
        );
        await sendTelegramMessage(chatId, "🛑 EC2 instance stopping...");
        break;

      case "/status":
        const resp = await ec2Client.send(
          new DescribeInstancesCommand({ InstanceIds: [INSTANCE_ID] })
        );
        const state = resp.Reservations[0].Instances[0].State.Name;
        await sendTelegramMessage(chatId, `📊 EC2 instance status: ${state}`);
        break;

      default:
        await sendTelegramMessage(
          chatId,
          "❌ Unknown command. Use /start, /stop, or /status."
        );
    }

    return { statusCode: 200, body: "OK" };
  } catch (err) {
    console.error(err);
    return { statusCode: 500, body: "Error" };
  }
};

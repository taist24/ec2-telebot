# EC2 Telegram Bot

A Telegram bot for managing AWS EC2 instances remotely. This serverless application allows you to start, stop, and check the status of your EC2 instances through simple Telegram commands.

## Features

- 🚀 **Start EC2 instances** with `/start` command
- 🛑 **Stop EC2 instances** with `/stop` command
- 📊 **Check instance status** with `/status` command
- 🔒 **User authorization** - Only authorized users can control the instances
- ☁️ **Serverless deployment** - Runs on AWS Lambda
- 🔗 **Webhook integration** - Responds to Telegram messages in real-time

## Prerequisites

- AWS Account with appropriate permissions
- Telegram Bot Token (from [@BotFather](https://t.me/botfather))
- Node.js 18+ (for local development)
- AWS CLI configured (for deployment)

## Environment Variables

Set the following environment variables in your Lambda function:

| Variable         | Description                                                      | Required |
| ---------------- | ---------------------------------------------------------------- | -------- |
| `TELEGRAM_TOKEN` | Your Telegram bot token from BotFather                           | ✅ Yes   |
| `INSTANCE_ID`    | The EC2 instance ID to manage                                    | ✅ Yes   |
| `REGION`         | AWS region where your EC2 instance is located                    | ✅ Yes   |
| `ALLOWED_USERS`  | Comma-separated list of Telegram user IDs allowed to use the bot | ❌ No    |

## Setup Instructions

### 1. Create a Telegram Bot

#### Step-by-step Telegram Bot Creation:

1. **Start a chat with BotFather**:

   - Open Telegram and search for `@BotFather`
   - Click on the official BotFather bot (verified with a blue checkmark)
   - Start a conversation by clicking "START" or sending `/start`

2. **Create a new bot**:

   - Send the command `/newbot`
   - BotFather will ask for a name for your bot (this is the display name users will see)
   - Example: `EC2 Manager Bot`

3. **Choose a username**:

   - BotFather will ask for a username (this must be unique and end with "bot")
   - Example: `my_ec2_manager_bot` or `ec2_control_bot`
   - The username must be available (not taken by another bot)

4. **Get your bot token**:

   - After successful creation, BotFather will provide you with a bot token
   - The token looks like: `1234567890:ABCdefGHIjklMNOpqrsTUVwxyz`
   - **⚠️ Keep this token secure!** Anyone with this token can control your bot

5. **Optional: Configure bot settings**:
   - Send `/mybots` to BotFather to see your bots
   - Click on your bot name to access settings
   - You can set:
     - **Description**: What your bot does
     - **About**: Short description shown in chat info
     - **Bot Picture**: Upload an avatar for your bot
     - **Commands**: Set up command menu (see below)

#### Setting up Bot Commands Menu:

To make your bot more user-friendly, you can set up a commands menu:

1. Send `/mybots` to BotFather
2. Select your bot
3. Choose "Edit Bot" → "Edit Commands"
4. Send the following commands list:
   ```
   start - Start the EC2 instance
   stop - Stop the EC2 instance
   status - Check EC2 instance status
   ```

#### Getting Your Telegram User ID (for authorization):

To restrict bot access to specific users, you'll need your Telegram user ID:

1. **Method 1 - Using a bot**:

   - Message [@userinfobot](https://t.me/userinfobot) on Telegram
   - It will reply with your user ID

2. **Method 2 - Using raw API**:

   - Send a message to your bot (after setup)
   - Check the Lambda logs to see the user ID in the message payload

3. **Method 3 - Using @RawDataBot**:
   - Forward any message to [@RawDataBot](https://t.me/rawdatabot)
   - It will show detailed information including your user ID

#### Testing Your Bot:

1. **Find your bot**: Search for your bot's username in Telegram
2. **Start conversation**: Click "START" or send `/start`
3. **Initial behavior**: Before connecting to Lambda, the bot won't respond to commands
4. **After setup**: Once connected to your Lambda function, it will respond to EC2 commands

### 2. Deploy to AWS Lambda

1. Clone this repository:

   ```bash
   git clone https://github.com/taist24/ec2-telebot.git
   cd ec2-telebot
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a Lambda function in AWS Console or using AWS CLI
4. Upload the code to your Lambda function
5. Set the environment variables in Lambda configuration

### 3. Set up API Gateway

1. Create a new REST API in API Gateway
2. Create a POST method that triggers your Lambda function
3. Deploy the API and note the endpoint URL

### 4. Configure Telegram Webhook

Set the webhook URL for your bot using the following curl command:

```bash
curl -X POST "https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setWebhook" \
     -d "url=<YOUR_API_GATEWAY_ENDPOINT>"
```

Replace `<YOUR_BOT_TOKEN>` with your actual bot token and `<YOUR_API_GATEWAY_ENDPOINT>` with your API Gateway URL.

### 5. Configure IAM Permissions

Ensure your Lambda execution role has the following EC2 permissions:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ec2:StartInstances",
        "ec2:StopInstances",
        "ec2:DescribeInstances"
      ],
      "Resource": "*"
    }
  ]
}
```

## Usage

Once set up, you can use the following commands in your Telegram chat with the bot:

- `/start` - Start the EC2 instance
- `/stop` - Stop the EC2 instance
- `/status` - Check the current status of the EC2 instance

## Security

- **User Authorization**: The bot can be configured to only respond to specific Telegram user IDs
- **AWS IAM**: Uses IAM roles and policies to limit EC2 permissions
- **Environment Variables**: Sensitive data is stored in Lambda environment variables

## Project Structure

```
ec2-telebot/
├── index.mjs          # Main Lambda function code
├── package.json       # Project dependencies and metadata
└── README.md         # This file
```

## Dependencies

- **@aws-sdk/client-ec2**: AWS SDK for EC2 operations
- **axios**: HTTP client for Telegram API calls

## Error Handling

The bot includes error handling for:

- Unauthorized users
- Invalid commands
- AWS API errors
- Network connectivity issues

## Troubleshooting

### Common Telegram Bot Issues:

**Bot not responding to messages:**

- Verify the webhook is set correctly: `curl -X GET "https://api.telegram.org/bot<YOUR_TOKEN>/getWebhookInfo"`
- Check Lambda function logs in CloudWatch
- Ensure API Gateway is properly configured and deployed

**"Unauthorized" message:**

- Check if your Telegram user ID is in the `ALLOWED_USERS` environment variable
- If `ALLOWED_USERS` is empty, the bot allows all users
- Get your user ID using [@userinfobot](https://t.me/userinfobot)

**AWS permission errors:**

- Verify Lambda execution role has EC2 permissions
- Check if the `INSTANCE_ID` exists in the specified `REGION`
- Ensure the EC2 instance is in the same region as specified in environment variables

**Webhook setup issues:**

- Use HTTPS URLs only (HTTP not supported)
- URL must be publicly accessible
- Maximum URL length is 256 characters

### Webhook Management Commands:

```bash
# Check current webhook status
curl -X GET "https://api.telegram.org/bot<YOUR_TOKEN>/getWebhookInfo"

# Remove webhook (for testing with polling)
curl -X POST "https://api.telegram.org/bot<YOUR_TOKEN>/deleteWebhook"

# Set webhook again
curl -X POST "https://api.telegram.org/bot<YOUR_TOKEN>/setWebhook" \
     -d "url=<YOUR_API_GATEWAY_ENDPOINT>"
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

## Author

**Istiyak Tailor**

- Email: tailoristiyak303@gmail.com
- GitHub: [@taist24](https://github.com/taist24)

## Support

If you encounter any issues or have questions, please [open an issue](https://github.com/taist24/ec2-telebot/issues) on GitHub.

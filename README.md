# My Groceries - Alexa Skill for Todoist Shopping Lists

A complete Alexa skill that syncs your shopping list with Todoist, replacing the deprecated official integration.

## Features

- **Add items**: "Add milk" or "Add milk for tomorrow"
- **Add multiple items**: "Add eggs and bread"
- **Read your list**: "What's on my list?"
- **Remove items**: "Remove milk" or "I bought milk"
- **Clear your list**: "Clear my list" (with confirmation)
- **Concise responses**: No chatty filler, just what you need

## Prerequisites

- Alexa Developer Account ([developer.amazon.com](https://developer.amazon.com))
- Todoist Account ([todoist.com](https://todoist.com))
- Node.js 18.x installed locally
- AWS Account (if using self-hosted Lambda)
- ASK CLI installed (`npm install -g ask-cli`)

## Setup Instructions

### Step 1: Create Todoist OAuth App

1. Go to [Todoist Developers](https://developer.todoist.com/appconsole.html)
2. Click **"Create App"**
3. Fill in the form:
   - **App Name**: "My Groceries - Alexa"
   - **Description**: "Alexa skill for shopping list management"
   - **Integration type**: OAuth
   - **OAuth Redirect URL**: `https://pitangui.amazon.com/api/skill/link/<SKILL_ID>`
   - **OAuth Client ID**: Copy this - you'll need it later
   - **OAuth Client Secret**: Copy this - you'll need it later
4. Select **data:read_write** scope
5. Click **"Create"**
6. Save your Client ID and Client Secret

**Note**: You'll get the Skill ID after creating the Alexa skill. Return to Todoist to update the redirect URL.

### Step 2: Clone/Download This Project

```bash
cd /path/to/your/workspace
# Copy the alexa-todoist-shopping folder here
cd alexa-todoist-shopping
```

### Step 3: Configure Account Linking

1. Open `skill-package/skill.json`
2. Replace `YOUR_CLIENT_ID` with your Todoist OAuth Client ID
3. Replace `YOUR_CLIENT_SECRET` with your Todoist OAuth Client Secret

```json
{
  "accountLinking": {
    "accountLinkingConfig": {
      "clientId": "YOUR_ACTUAL_CLIENT_ID_HERE",
      "clientSecret": "YOUR_ACTUAL_CLIENT_SECRET_HERE",
      ...
    }
  }
}
```

4. After deploying the skill and getting your Skill ID, update the OAuth redirect URL in Todoist app settings

### Step 4: Set Up Alexa Skill

#### Option A: Alexa-Hosted (Recommended)

1. Initialize ASK CLI:
   ```bash
   ask init
   ```
2. Select "Profile 'default'" or create a new profile
3. Create the skill:
   ```bash
   ask new
   ```
4. Follow the prompts:
   - Skill name: `My Groceries`
   - Choose runtime: `Alexa-hosted (Node.js)`
   - Choose template: `Custom` (then skip template)
5. Deploy to Alexa-hosted:
   ```bash
   ask deploy --target lambda
   ```

**Important**: For Alexa-hosted, you must use the Alexa Developer Console to upload files:
1. Go to your skill in [developer.amazon.com](https://developer.amazon.com)
2. Click **Code** tab
3. Upload all files from the `lambda/` folder
4. Upload the interaction model in the **Build** tab

#### Option B: Self-Hosted (AWS Lambda)

1. Initialize ASK CLI:
   ```bash
   ask init
   ```
2. Create the skill:
   ```bash
   ask new --skill-name "My Groceries" --skill-id "amzn1.ask.skill.YOUR_SKILL_ID" --lambda-name "alexa-todoist-shopping"
   ```
3. Configure AWS credentials:
   ```bash
   ask configure
   ```
4. Deploy to AWS:
   ```bash
   ask deploy
   ```

5. Set up DynamoDB table for persistence:
   ```bash
   aws dynamodb create-table \
     --table-name alexa-todoist-shopping-persistence \
     --attribute-definitions AttributeName=id,AttributeType=S \
     --key-schema AttributeName=id,KeyType=HASH \
     --billing-mode PAY_PER_REQUEST \
     --region us-east-1
   ```

6. Add environment variable to Lambda:
   - Key: `DYNAMODB_PERSISTENCE_TABLE_NAME`
   - Value: `alexa-todoist-shopping-persistence`

### Step 5: Update Interaction Model

1. Go to your skill in the Alexa Developer Console
2. Navigate to **Interaction Model → JSON Editor**
3. Paste the contents of `skill-package/interactionModels/custom/en-US.json`
4. Click **Save Model** then **Build Model**

### Step 6: Update Todoist Redirect URL

1. Find your Skill ID (shown in Alexa Developer Console)
2. Go back to [Todoist Developer Console](https://developer.todoist.com/appconsole.html)
3. Edit your app settings
4. Update OAuth Redirect URL:
   ```
   https://pitangui.amazon.com/api/skill/link/YOUR_SKILL_ID
   ```
5. Save changes

## Deployment Guide

### Using ASK CLI

```bash
# Deploy everything (skill, model, lambda)
ask deploy

# Deploy only the lambda function
ask deploy --target lambda

# Deploy only the interaction model
ask deploy --target model
```

### Using Alexa Developer Console

1. **Code Tab**: Upload lambda files
2. **Build Tab**: Update interaction model
3. **Test Tab**: Enable testing
4. **Distribution Tab**: Complete publishing information

## Configuration Options

### Change Project Name

If you want to use a different Todoist project name:

1. Open `lambda/index.js` and change the `PROJECT_NAME` variable:
   ```javascript
   const PROJECT_NAME = 'Shopping'; // Change this
   ```
2. Also update in:
   - `lambda/handlers/AddItemHandler.js`
   - `lambda/handlers/AddMultipleHandler.js`
   - `lambda/handlers/RemoveItemHandler.js`

### Change Invocation Name

Edit `skill-package/interactionModels/custom/en-US.json`:
```json
{
  "interactionModel": {
    "languageModel": {
      "invocationName": "my groceries" // Change this
    }
  }
}
```

Then redeploy:
```bash
ask deploy --target model
```

### Customize Response Style

All handlers return concise responses. To make them more verbose, edit the `speech` variables in each handler file under `lambda/handlers/`.

## Testing Checklist

### Basic Functionality

- [ ] **Add Item**: "Alexa, ask my groceries to add milk"
  - ✅ Should say "Added milk."
  - ✅ Check Todoist Shopping project for task

- [ ] **Add Item with Due Date**: "Alexa, ask my groceries to add milk for tomorrow"
  - ✅ Should say "Added milk for tomorrow."
  - ✅ Check Todoist for due date

- [ ] **Add Multiple Items**: "Alexa, ask my groceries to add eggs and bread"
  - ✅ Should say "Added 2 items."
  - ✅ Check both items in Todoist

- [ ] **Read List**: "Alexa, ask my groceries what's on my list"
  - ✅ Should read all items
  - ✅ Format: "Your list has X items: item1, item2, item3."
  - ✅ Empty list: "Your list is empty."

- [ ] **Remove Item**: "Alexa, ask my groceries to remove milk"
  - ✅ Should say "Removed milk."
  - ✅ Task should be completed in Todoist

- [ ] **Clear List**: "Alexa, ask my groceries to clear my list"
  - ✅ Should say "Clear all X items?"
  - [ ] Say "Yes": Should say "Cleared your list." and complete all tasks
  - [ ] Say "No": Should cancel and do nothing

- [ ] **Help**: "Alexa, ask my groceries for help"
  - ✅ Should list available commands

### Account Linking

- [ ] **Without Linking**: Try to add item without linking account
  - ✅ Should ask to link account
  - ✅ Link account in Alexa app
  - ✅ Retry command should work

### Error Handling

- [ ] **Network Error**: Simulate network failure
  - ✅ Should say "Sorry, couldn't reach Todoist. Try again."

- [ ] **Item Not Found**: Try to remove non-existent item
  - ✅ Should say "Couldn't find [item] on your list"

### Fallback

- [ ] **Unrecognized Command**: Say something unexpected
  - ✅ Should try to interpret as add item
  - ✅ Should say "Added [item]." or ask for clarification

## Troubleshooting

### "Please link your Todoist account"

- Ensure account linking is configured in `skill.json`
- Verify Client ID and Secret are correct
- Check OAuth redirect URL matches in Todoist

### "Sorry, couldn't reach Todoist"

- Check your internet connection
- Verify Todoist API is accessible
- Check for API rate limits

### "Your list is empty" when items exist

- Verify project ID is stored correctly
- Check DynamoDB persistence table
- Project might be named differently than "Shopping"

### Deployment Fails

- Ensure ASK CLI is authenticated: `ask configure`
- Check AWS credentials for self-hosted
- Verify Skill ID is correct

## Project Structure

```
alexa-todoist-shopping/
├── lambda/                          # Lambda function code
│   ├── index.js                     # Main entry point
│   ├── package.json                 # Dependencies
│   ├── handlers/                    # Intent handlers
│   │   ├── AddItemHandler.js
│   │   ├── AddMultipleHandler.js
│   │   ├── ReadListHandler.js
│   │   ├── RemoveItemHandler.js
│   │   ├── ClearListHandler.js
│   │   ├── HelpHandler.js
│   │   ├── ErrorHandler.js
│   │   └── FallbackHandler.js
│   ├── services/
│   │   └── todoistService.js        # Todoist API client
│   └── interceptors/
│       └── RequestInterceptor.js    # Request processing
├── skill-package/                   # Skill configuration
│   ├── skill.json                   # Manifest
│   └── interactionModels/
│       └── custom/
│           └── en-US.json           # Interaction model
└── README.md                        # This file
```

## Dependencies

```json
{
  "ask-sdk-core": "^2.14.0",
  "ask-sdk-model": "^1.86.0",
  "axios": "^1.6.0"
}
```

## License

ISC

## Support

For issues or questions:
- Check the [Alexa Skills Kit documentation](https://developer.amazon.com/docs/alexa-ask-toolkit)
- Review [Todoist REST API docs](https://developer.todoist.com/rest/v2/)
- Open an issue in this repository

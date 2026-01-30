# Quick Start Guide

This is a condensed version of the setup process. For detailed instructions, see [README.md](README.md).

## 5-Minute Setup

### 1. Create Todoist OAuth App (2 min)

1. Go to [Todoist Developers](https://developer.todoist.com/appconsole.html)
2. Click **"Create App"**
3. Enter:
   - **App Name**: "My Groceries - Alexa"
   - **OAuth Redirect URL**: `https://pitangui.amazon.com/api/skill/link/YOUR_SKILL_ID` (you'll update this after creating the skill)
   - **Scopes**: `data:read_write`
4. Copy the **Client ID** and **Client Secret**

### 2. Configure Skill (1 min)

1. Open `skill-package/skill.json`
2. Replace `YOUR_CLIENT_ID` with your Client ID
3. Replace `YOUR_CLIENT_SECRET` with your Client Secret

### 3. Deploy Skill (2 min)

**For Alexa-Hosted (easiest):**

```bash
# Install ASK CLI
npm install -g ask-cli

# Initialize
ask init

# Create skill (follow prompts, select Alexa-hosted)
ask new

# Upload files via Alexa Developer Console:
# 1. Go to developer.amazon.com
# 2. Open your skill
# 3. Code tab → Upload all lambda/ files
# 4. Build tab → Upload en-US.json interaction model
```

**For AWS Lambda:**

```bash
# Deploy
ask deploy

# Create DynamoDB table
aws dynamodb create-table \
  --table-name alexa-todoist-shopping-persistence \
  --attribute-definitions AttributeName=id,AttributeType=S \
  --key-schema AttributeName=id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST
```

### 4. Link Your Account (30 sec)

1. Enable the skill in Alexa app
2. Click "Link Account"
3. Sign in to Todoist
4. Authorize the app

### 5. Test (30 sec)

Try these commands:
- "Alexa, ask my groceries to add milk"
- "Alexa, ask my groceries what's on my list"
- "Alexa, ask my groceries to remove milk"

## That's It!

Your shopping list is now synced with Todoist. Check your "Shopping" project in Todoist to see your items.

---

**Need Help?** See [README.md](README.md) for troubleshooting and advanced configuration.

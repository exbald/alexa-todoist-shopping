# Deployment Guide - Alexa Todoist Shopping Skill

Step-by-step instructions to deploy your skill on Alexa-hosted for free and connect it to Todoist.

---

## Step 1: Create a Todoist OAuth App

1. Go to https://developer.todoist.com/appmgr.html
2. Click "Create App"
3. Fill in:
   - **App Name**: `My Groceries Alexa Skill` (or whatever you want)
   - **Email**: Your email
   - **Organization Name**: Your name (or leave blank if personal)
4. Click **Create App**
5. Copy your **Client ID** (you'll need it later)
6. Copy your **Client Secret** (you'll need it later)

**Important:** Leave the redirect URL blank for now — you'll update it after creating the Alexa skill.

---

## Step 2: Create Your Alexa Skill

1. Go to https://developer.amazon.com/alexa/console/ask
2. Sign in with your Amazon account
3. Click **Create Skill**
4. Fill in:
   - **Skill Name**: `My Groceries`
   - **Default Language**: English
   - **Choose a model to add to your skill**: Custom
5. Click **Create Skill**
6. On the "Choose a method to host your skill's backend resources" page:
   - Select **Alexa-hosted (Python or Node.js)**
   - Click **Next**
7. Select **Node.js 18.x** as your runtime
8. Click **Next**

9. **Copy your Skill ID** — you'll see it in the top-right corner or in the URL. It looks like `amzn1.ask.skill.xxxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`

---

## Step 3: Update Todoist OAuth Redirect URL

1. Go back to your Todoist app at https://developer.todoist.com/appmgr.html
2. Find your app and click **Edit**
3. In **OAuth redirect URL**, paste:
   ```
   https://pitangui.amazon.com/api/skill/link/XXXXXX
   ```
   Replace `XXXXXX` with your Skill ID (the part after `amzn1.ask.skill.`)
4. Click **Save**

---

## Step 4: Configure Your Skill

### 4.1 Update skill.json with Your Credentials

1. On your local machine, open `/root/clawd/alexa-todoist-shopping/skill-package/skill.json`
2. Find the `accountLinkingConfig` section
3. Replace `YOUR_CLIENT_ID` with your actual Todoist Client ID
4. Replace `YOUR_CLIENT_SECRET` with your actual Todoist Client Secret

It should look like:
```json
{
  "accountLinkingConfig": {
    "accessTokenScheme": "REQUEST_BODY_CREDENTIALS",
    "accessTokenUrl": "https://todoist.com/oauth/access_token",
    "authorizationUrl": "https://todoist.com/oauth/authorize",
    "clientId": "YOUR_ACTUAL_CLIENT_ID_HERE",
    "scopes": ["data:read_write"]
  }
}
```

### 4.2 Upload Your Skill Code to Alexa

There are two ways to do this. Choose one:

#### Option A: Via Developer Console (Easier)

1. In the Alexa Developer Console, on the left sidebar, click **Code Editor**
2. Delete all the default code in the files
3. Create the folder structure and paste the code from these files:
   - `lambda/index.js`
   - `lambda/package.json`
   - `lambda/handlers/AddItemHandler.js`
   - `lambda/handlers/AddMultipleHandler.js`
   - `lambda/handlers/ReadListHandler.js`
   - `lambda/handlers/RemoveItemHandler.js`
   - `lambda/handlers/ClearListHandler.js`
   - `lambda/handlers/HelpHandler.js`
   - `lambda/handlers/ErrorHandler.js`
   - `lambda/handlers/FallbackHandler.js`
   - `lambda/services/todoistService.js`
   - `lambda/interceptors/RequestInterceptor.js`
4. Click **Save** (top right)
5. Wait for the build to complete

#### Option B: Via ASK CLI (Faster for experienced users)

1. Install ASK CLI:
   ```bash
   npm install -g ask-cli
   ```
2. Initialize your skill:
   ```bash
   cd /root/clawd/alexa-todoist-shopping
   ask init
   ```
3. Deploy:
   ```bash
   ask deploy
   ```

---

## Step 5: Configure Interaction Model

1. In the Alexa Developer Console, click **Interaction Model** → **JSON Editor**
2. Delete the existing JSON
3. Paste the contents of `skill-package/interactionModels/custom/en-US.json`
4. Click **Save Model** (top right)
5. Click **Build Model** and wait for it to complete

---

## Step 6: Test Your Skill

### 6.1 Enable the Skill

1. In the Alexa Developer Console, click **Test** (top tabs)
2. Make sure **Skill testing is enabled in development** is toggled **On**
3. In the "Alexa Simulator", you can test by typing or using your voice

### 6.2 Link Your Todoist Account

1. Say (or type): **"Alexa, open my groceries"**
2. Alexa should respond: **"Please link your Todoist account in the Alexa app."**
3. Open the Alexa app on your phone
4. Go to **Skills & Games** → **Your Skills** → **My Groceries**
5. Click **Settings** → **Link Account**
6. You'll be redirected to Todoist — authorize the app
7. You should see "Account linked successfully"

### 6.3 Run Through the Test Checklist

Try these commands in the simulator:

| Command | Expected Response |
|---------|-------------------|
| "Add milk" | "Added milk." |
| "Add eggs for tomorrow" | "Added eggs for tomorrow." |
| "What's on my list?" | "Your list has 2 items: milk, eggs." or "Your list is empty." |
| "Remove milk" | "Removed milk." or "Couldn't find milk on your list." |
| "Clear the list" | "Clear all 2 items?" → then say "Yes" |
| "Help" | "Say things like 'add milk', 'what's on my list', or 'remove eggs'. What would you like?" |

---

## Step 7: Test on Your Actual Alexa Device

1. Open the **Alexa app** on your phone
2. Go to **Skills & Games** → **Your Skills** → **My Groceries**
3. Make sure the skill is enabled
4. Say to your Alexa: **"Alexa, open my groceries"**
5. Try adding items: **"Alexa, tell my groceries to add milk"**
6. Check your Todoist — the "Shopping" project should have your items!

---

## Troubleshooting

### "Please link your Todoist account"
- Make sure you authorized the Todoist app in the Alexa app
- Check that your Client ID and Secret are correct in skill.json
- Verify the OAuth redirect URL matches your Skill ID format

### "Sorry, couldn't reach Todoist. Try again."
- Check your internet connection
- Verify Todoist API is up: https://status.todoist.com/
- Check your Todoist app is still active (not deleted)

### Items not appearing in Todoist
- Make sure the "Shopping" project exists in Todoist (or the skill will create it)
- Check the project ID was saved correctly (skill auto-creates if missing)
- Try disabling and re-enabling the skill to reset the stored project ID

### Build errors in Alexa Developer Console
- Check that all handler files are present
- Verify `package.json` dependencies are correct
- Make sure `index.js` properly exports and registers all handlers

---

## Next Steps

Once deployed and working:

1. ✅ **Certify for public release** (optional) — go through Amazon's certification process to make it available to everyone
2. ✅ **Add voice shopping lists** to your daily routine — just say "Alexa, add milk" while cooking
3. ✅ **Customize the project name** — edit `todoistService.js` if you want a different project than "Shopping"

---

## File Reference

Your project is at: `/root/clawd/alexa-todoist-shopping/`

Key files:
- `skill.json` - Skill manifest with OAuth config (update Client ID/Secret here)
- `interactionModels/custom/en-US.json` - Interaction model
- `lambda/index.js` - Main entry point
- `lambda/handlers/` - All intent handlers
- `lambda/services/todoistService.js` - Todoist API client

---

Need help? Check the full documentation in `README.md` or run into issues? Let me know!

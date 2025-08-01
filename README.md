# TK Payment Tracker PWA

This is a simple Progressive Web App (PWA) to track payments.

## How to Deploy to GitHub Pages

Follow these steps to publish your PWA and make it accessible to everyone online.

### Step 1: Create a GitHub Repository

1.  Go to [GitHub](https://github.com/) and log in.
2.  Click the `+` icon in the top right corner and select **New repository**.
3.  Give your repository a name (e.g., `tk-payment-tracker`).
4.  Choose **Public** so that GitHub Pages can serve your site.
5.  Click **Create repository**.

### Step 2: Upload Your Project Files

1.  On your new repository's page, click the **Add file** button and select **Upload files**.
2.  Drag and drop all your project files into the upload area:
    *   `index.html`
    *   `style.css`
    *   `components.css`
    *   `invoice.css`
    *   `script.js`
    *   `state.js`
    *   `ui.js`
    *   `utils.js`
    *   `invoice.js`
    *   `toast.js`
    *   `firebase.js`
    *   `handlers.js`
    *   `pwa.js`
    *   `theme.js`
    *   `manifest.json`
    *   `service-worker.js`
    *   `icon-192.png`
    *   `icon-512.png`
    *   `README.md` (this file)
3.  Add a commit message (e.g., "Initial commit") and click **Commit changes**.

### Step 2: Configure Firebase (Important!)

Before your app can save data online, you must set up a Firebase project and add your unique configuration keys to the code.

1.  **Create a Firebase Project**:
    *   Go to the [Firebase Console](https://console.firebase.google.com/) and click **Add project**.
    *   Give your project a name and follow the on-screen steps.
2.  **Set up a Web App**:
    *   In your project's dashboard, click the web icon (`</>`) to add a web app.
    *   Give it a nickname and click **Register app**.
    *   Firebase will show you a configuration object (`firebaseConfig`). **Copy this object.**
3.  **Add Config to Your Code**:
    *   Open the `firebase.js` file in your project.
    *   You will see a placeholder `firebaseConfig` object. **Replace the entire placeholder object with the one you copied from Firebase.**
4.  **Set up Realtime Database**:
    *   In the Firebase Console, go to **Build > Realtime Database**.
    *   Click **Create Database**.
    *   Choose a location and select **Start in test mode**. This allows anyone to read/write to your database for 30 days. Click **Enable**.
    *   **For permanent access (for this personal app only):** Go to the **Rules** tab in the Realtime Database section and change the rules to:
        ```json
        {
          "rules": {
            ".read": "true",
            ".write": "true"
          }
        }
        ```
    *   Click **Publish**.

**Note:** These rules make your database publicly accessible. This is okay for a personal tool but not for a production application with sensitive user data.

### Step 3: Enable GitHub Pages

1.  In your repository, click on the **Settings** tab.
2.  In the left sidebar, click on **Pages**.
3.  Under the "Branch" section, select the `main` branch (or `master` if that's your default) from the dropdown menu.
4.  Leave the folder as `/ (root)`.
5.  Click **Save**.

### Step 4: Access Your Live PWA

1.  After saving, GitHub will generate a URL for your live site. It will look something like `https://YOUR_USERNAME.github.io/YOUR_REPOSITORY_NAME/`.
2.  It might take a few minutes for your site to become live. You can refresh the Pages settings page to see the status.
3.  Once it's published, visit the URL in your browser (preferably Chrome on a desktop or Android device to test the PWA features).

### Step 5: Configure Firebase Database Rules (Important!)

If the app shows errors like "PERMISSION_DENIED" or fails to save history online, you need to update your Firebase Realtime Database rules.

1.  Go to your [Firebase Console](https://console.firebase.google.com/).
2.  Select your project (e.g., `my-sister-f81fe`).
3.  In the left sidebar, under "Build", click on **Realtime Database**.
4.  Click on the **Rules** tab at the top.
5.  You will see some existing rules. Replace them with the following to allow public read and write access:
    ```json
    {
      "rules": {
        ".read": "true",
        ".write": "true"
      }
    }
    ```
6.  Click **Publish**. The changes should take effect immediately. Your app should now be able to save and load history correctly.

**Note:** These rules make your database publicly accessible. For a production app, you would want to set up more secure rules. For this personal tracking tool, these rules are sufficient.

### Testing the PWA

*   **Offline Mode**: Open your site, then in your browser's developer tools, go to the "Network" tab and check the "Offline" box. Refresh the page. It should still load from the cache.
*   **Installation**: After visiting the site a couple of times, you should see the "Install App" button appear. Clicking it will prompt you to add the app to your home screen or desktop.
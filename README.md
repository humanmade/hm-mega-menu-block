# How to Use the HM Mega Menu Block Plugin

This guide explains how to create and customize a mega menu using the HM Mega Menu Block plugin.

https://github.com/user-attachments/assets/752c6214-ad3b-4dfb-a687-ad3826f2279a


---

## Installation and usage

### Step 1: Install and Activate the HM Mega Menu Block Plugin
1. **Install the Plugin**:
   - If the plugin is not installed yet, upload or install it from the plugin directory.
2. **Activate the Plugin**:
   - Go to **Plugins > Installed Plugins** and activate the `HM Mega Menu Block` plugin.

---

### Step 2: Add a New Mega Menu Template Part
1. **Open the Site Editor**:
   - Go to **Appearance > Editor** to access the block editor.
2. **Create a New Template Part**:
   - In the editor, click **Add New** to create a new pattern or template part.
   - Assign a name to the template part (e.g., "Mega Menu").
   - Designate it as a **Mega Menu** type.

---

### Step 3: Build the Mega Menu Layout
1. **Add Groups**:
   - In the newly created template part, use **Group** blocks to structure the menu.
   - Add nested groups for creating multi-level menus.
2. **Add Content**:
   - Insert blocks like:
     - **Navigation Block** for menu links.
     - **Heading Block** for section titles.
     - Other blocks (e.g., images, buttons) to customize the layout.
3. **Customize**:
   - Add any colors, styles, or additional elements to personalize the mega menu.

---

### Step 4: Link the Mega Menu to the Header
1. **Edit the Header Template Part**:
   - In the Site Editor, open the **Header** template part.
2. **Insert the HM Mega Menu Block**:
   - Add the `HM Mega Menu Block` to the header inside the **Navigation Block**.
   - Add a label to the Mega Menu uat the block section, on the right side of your screen.
   - Link it to the template part created for the mega menu (e.g., "Mega Menu").
3. **Save Changes**

---

### Step 5: Test the Mega Menu
1. **Preview on the Front-End**:
   - Visit your site's homepage to see the mega menu in action.

---

### Step 6: Make Final Adjustments
1. **Fix Positioning Issues**:
   - Ensure the mega menu is properly aligned and sticky (if needed).
2. **Enhance Styling**:
   - Customize colors, spacing, and other design elements to match your site.

---

## Notes and Tips
- You can create multiple mega menus by repeating these steps and linking them to different template parts.
- Adjust sticky positioning or other advanced behaviors as necessary.

This plugin provides a flexible, code-light way to build and customize mega menus in WordPress!

## Local Environment

This project uses [wp-env](https://developer.wordpress.org/block-editor/reference-guides/packages/packages-env/) to run a lightweight, containerized WordPress instance at [localhost:6368](http://localhost:6368) for testing purposes. The default username for the localhost environment is `admin`, with the password `password`. Run `npm run build` (or `npm start`) first so the block assets exist.

These commands can be used to interact with the environment:

Command | Purpose
---- | ----
`npm run env:start` | Start the local environment at http://localhost:6368
`npm run env:bootstrap` | Seed demo "Products" and "Resources" mega menus into the Twenty Twenty-Five header (safe to re-run)
`npm run env:stop` | Turn off the local environment
`npm run env:cli -- wp ...` | Run WP-CLI commands within the environment
`npm run env:logs` | Open (and tail) the error logs for the application<sup>&ddagger;</sup>
`npm run env:db` | Open the database in the mysql command line
`npm run env:destroy` | Fully destroy the local environment (deletes container database)

<sup>&ddagger;</sup> This command deliberately filters out GET/OPTIONS/HEAD/POST/PUT access log entries

## Release Process

Merges to `main` will automatically build to the `release` branch.

Commits in the `release` branch may be [tagged for installation via packagist](https://packagist.org/packages/humanmade/hm-mega-menu-block) and [composer](http://getcomposer.org/), and optionally marked as releases in GitHub for download. A project may also be set up to track the `dev-release` branch to always pull in the latest built beta version.

## Changelog

### 1.1.7

- Eliminate unwanted horizontal scrolling on long pages by using 100% max width on full-width menus instead of 100vw

### 1.1.6

- Accepts `composer/installers` 1.x as well as 2.x, so sites still on 1.x can install the plugin.

### 1.1.5

- Keeps taps working inside the core Navigation overlay while another menu is open. A tap no longer closes the open panel before its click lands, so the tapped item opens.
- Updates the tutorial video in the README.
- Requires `composer/installers`, so Composer installs the plugin into `plugins/`.

### 1.1.4

- Resolve PHPCS warnings where static analysis could not detect pre-sanitized values.
- Introduce CI to run key PHPCS sniffs on pull requests going forward.

### 1.1.3

- Keeps a menu open inside the core Navigation overlay, whose focus handling previously pulled focus to its first element and closed the panel as soon as it opened.

### 1.1.2

- Connects each disclosure button to its panel and keeps its expanded state synchronized.
- Closes an open menu when keyboard focus leaves it while preserving Escape focus restoration.

### 1.1.1

- Adds menu close when user presses escape key when the menu is not in focus.
- Adds menu close when user clicks outside of the menu.
- Adds menu close when another menu is opened.

### 1.0.0 / 1.0.1

- Initial Release. v1.0.1 created to work around a mis-targeted tag pushed to Composer.

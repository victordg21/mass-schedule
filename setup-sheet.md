# Setup Google Sheet - Horarios de Missa

Your Google Sheet has been created at:
https://docs.google.com/spreadsheets/d/1YcHVNzMy0ftzeP1vjK7GjMoZ7LWQ-8HZbZogkGSphgE/edit

## Quick Setup (3 minutes)

### Step 1: Rename the first tab
1. Open the sheet link above
2. Right-click the "Sheet1" tab at the bottom
3. Rename it to **churches**

### Step 2: Import the churches data
1. Go to **File > Import**
2. Click **Upload** tab
3. Upload the file: `data/churches.csv` from your project
4. Choose **Replace current sheet**
5. Click **Import data**

### Step 3: Create and import the other 3 tabs
For each of these files, repeat:
1. Click the **+** button at the bottom to add a new tab
2. Rename the tab to the exact name shown below
3. Go to **File > Import > Upload**
4. Upload the file
5. Choose **Insert new sheet** or **Replace current sheet** (the tab you just created)

| Tab name      | File to upload          |
|---------------|------------------------|
| churches      | data/churches.csv      |
| masses        | data/masses.csv        |
| confessions   | data/confessions.csv   |
| adorations    | data/adorations.csv    |

### Step 4: Share the sheet
1. Click **Share** button (top right)
2. Change to **Anyone with the link** > **Viewer**
3. Click **Done**

That's it! Your site will now read data live from this Google Sheet.

## How to edit data going forward
- Open the Google Sheet from any browser or phone
- Edit church info, add/remove mass times, etc.
- Changes appear on the site automatically (no redeploy needed)
- The local `data/data.json` serves as a fallback if the sheet is unreachable

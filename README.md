# Lost child help desk (School Annual Day)

Three separate apps that share one live Firestore list:

| App | Who uses it | Address after setup |
|---|---|---|
| Parent | Parents, by scanning the QR code. No login. | `https://YOUR-NAME.github.io/REPO/parent/` |
| Volunteer | Help desk volunteers. Email + password login. | `https://YOUR-NAME.github.io/REPO/volunteer/` |
| Admin | Teachers and principal, sharing one login. | `https://YOUR-NAME.github.io/REPO/admin/` |

Every page has an English / ಕನ್ನಡ switch at the top right. Everything runs on the free Firebase (Spark) plan and free GitHub Pages.

---

## Setup (about 20 minutes, no coding)

### 1. Create the Firebase project
1. Go to https://console.firebase.google.com and sign in with the school's Google account.
2. Click **Create a project**, name it (for example `annual-day-lost-child`), and finish. Google Analytics is not needed.

### 2. Connect the app to Firebase
1. On the project home page, click the **Web** icon (`</>`) to add a web app. Give it any nickname. Do not tick Firebase Hosting.
2. Firebase shows a block called `firebaseConfig`. Copy the six values.
3. Open `assets/firebase-config.js` and replace each `PASTE_HERE` with the matching value.
4. `ADMIN_EMAILS` holds the one shared teacher/principal login, `principal@yourschool.in`. Leave it, or change it to match the login you create in step 4.

### 3. Create the database
1. In Firebase, open **Build > Firestore Database** and click **Create database**.
2. Choose location **asia-south1 (Mumbai)** and **Start in production mode**.
3. Open the **Rules** tab, delete what is there, paste the whole of `firestore.rules`, and click **Publish**. If you changed the admin email in step 2, change it in `isAdmin()` too.

### 4. Create the logins
1. Open **Build > Authentication**, click **Get started**, choose **Email/Password**, turn it on and save.
2. On the **Users** tab, click **Add user** and create:
   - one shared volunteer login, for example `volunteers@yourschool.in` with a password you give to volunteers;
   - one shared login for all teachers and the principal: `principal@yourschool.in`.
   These do not need to be real mailboxes.

### 5. Put it on GitHub Pages
1. On https://github.com create a new **public** repository, for example `lost-child`.
2. Click **Add file > Upload files** and drag in everything from this folder (the `assets`, `parent`, `volunteer` and `admin` folders, plus `index.html`, `firestore.rules` and this README). Click **Commit changes**.
3. Open **Settings > Pages**. Under **Build and deployment**, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, and save.
4. After a minute the site address appears at the top of that page, like `https://YOUR-NAME.github.io/lost-child/`.

### 6. Allow your GitHub address to sign in
In Firebase, open **Authentication > Settings > Authorized domains**, click **Add domain**, and add `YOUR-NAME.github.io`.

### 7. Print the parent QR code
Open the admin app, sign in with the teacher/principal login, scroll to **Parent QR code**, and press **Print**. It points to the parent app automatically.

---

## On the day

**Parents** scan the QR code, type their name and phone number, and see the children waiting at the help desk. The list updates by itself.

**Volunteers** open the volunteer app, sign in, type the child's name and choose class and section, then press **Add to list**. When the parent collects the child, press **Handed to parent**. The name disappears from the parent list. Press **Undo** if you tapped by mistake.

**Teachers and the principal** open the admin app with the shared login. They can see how many children are waiting and reunited, filter by class and section, and see who checked in. They can also add a child, **Edit** a child's name, class, section or note, move a child back to waiting, or delete a wrong entry.

**After the event** a teacher presses **Clear everything after the event** on the admin app. This deletes all children and parent phone numbers.

## Who can do what (enforced by `firestore.rules`)
- Every parent's name and phone number is saved when they check in. Volunteers and the teacher/principal login can see and search the list. Parents cannot see other parents' phone numbers or change the list.
- Signed-in volunteers can add children and mark them handed over.
- Only the shared teacher/principal login can edit children's details, see parent phone numbers and clear everything.

## Changing things
- Classes and sections: edit `CLASSES` and `SECS` near the top of `assets/common.js`.
- Wording in English or Kannada: edit the `en` and `kn` lists in `assets/common.js`.

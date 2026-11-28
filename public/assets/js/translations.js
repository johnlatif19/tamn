(function () {
  "use strict";

  const DICT = {
    ar: {
      "common.or": "أو",
      "common.show": "إظهار",
      "common.hide": "إخفاء",
      "common.cancel": "إلغاء",
      "common.yes": "نعم",
      "common.no": "لا",
      "common.copyFailed": "فشل النسخ.",
      "common.codeCopied": "تم نسخ الرمز.",
      "common.linkCopied": "تم نسخ الرابط.",
      "common.requestFailed": "فشل الطلب",

      "nav.home": "الرئيسية",
      "nav.how": "كيف يعمل",
      "nav.emergency": "أرقام الطوارئ",
      "nav.groups": "مجموعاتي",
      "nav.create": "إنشاء",
      "nav.join": "انضمام",
      "nav.login": "تسجيل الدخول",
      "nav.signup": "إنشاء حساب",
      "nav.logout": "تسجيل الخروج",

      "home.title": "TAMN — طمّن من تحب",
      "home.pill": "منصة طمأنة في الطوارئ",
      "home.headline": "طمّن من تحب أنك بخير عندما يهم الأمر حقًا.",
      "home.tagline": "في وقت الخطر، طمّن اللي بتحبهم إنك بخير.",
      "home.lead": "تساعد TAMN العائلات والأصدقاء والمجموعات الموثوقة على تأكيد سلامتهم أثناء الحرائق والحوادث والكوارث — فورًا وبخصوصية.",
      "home.createCta": "إنشاء مجموعة",
      "home.joinCta": "الانضمام لمجموعة",
      "home.mockTitle": "دائرة العائلة",
      "home.mockSara": "سارة — بخير · منذ دقيقتين",
      "home.mockOmar": "عمر — بخير · منذ 5 دقائق",
      "home.mockLina": "لينا — بانتظار التأكيد",
      "home.mockButton": "أنا بخير",
      "home.howTitle": "كيف تعمل TAMN",
      "home.howSub": "ثلاث خطوات بسيطة لإبقاء دائرتك على اطلاع.",
      "home.step1Title": "أنشئ مجموعة",
      "home.step1Text": "أنشئ مجموعة خاصة لعائلتك أو دائرتك الموثوقة في ثوانٍ.",
      "home.step2Title": "ادعُ الأعضاء",
      "home.step2Text": "شارك رمزًا من ستة أحرف أو رابط دعوة خاصًا.",
      "home.step3Title": "أكّد سلامتك",
      "home.step3Text": "اضغط \"أنا بخير\" ويرى الجميع حالتك فورًا.",
      "home.emergencyTitle": "أرقام الطوارئ",
      "home.emergencySub": "في حالة الطوارئ الحقيقية، اتصل بخدمات الطوارئ مباشرة أولًا.",

      "emg.fire": "المطافئ",
      "emg.ambulance": "الإسعاف",
      "emg.police": "الشرطة",
      "emg.electricity": "كهرباء الطوارئ",
      "emg.gas": "غاز الطوارئ",

      "footer.tagline": "طمأنة خاصة في الطوارئ لمن يهمونك.",
      "footer.create": "إنشاء مجموعة",
      "footer.join": "الانضمام لمجموعة",
      "footer.rights": "جميع الحقوق محفوظة.",

      "login.title": "تسجيل الدخول — TAMN",
      "login.heading": "مرحبًا بعودتك",
      "login.sub": "سجّل الدخول للاطمئنان على مجموعاتك.",
      "login.google": "المتابعة بـ Google",
      "login.apple": "المتابعة بـ Apple",
      "login.email": "البريد الإلكتروني",
      "login.password": "كلمة المرور",
      "login.remember": "تذكرني",
      "login.forgot": "نسيت كلمة المرور؟",
      "login.submit": "تسجيل الدخول",
      "login.newHere": "جديد على TAMN؟",
      "login.createAccount": "إنشاء حساب",

      "signup.title": "إنشاء حساب — TAMN",
      "signup.heading": "أنشئ حسابك",
      "signup.sub": "انضم إلى TAMN وأبقِ دائرتك على اطلاع.",
      "signup.google": "المتابعة بـ Google",
      "signup.apple": "المتابعة بـ Apple",
      "signup.name": "الاسم الكامل",
      "signup.email": "البريد الإلكتروني",
      "signup.password": "كلمة المرور",
      "signup.passwordHint": "8 أحرف على الأقل.",
      "signup.confirm": "تأكيد كلمة المرور",
      "signup.submit": "إنشاء الحساب",
      "signup.haveAccount": "لديك حساب بالفعل؟",
      "signup.login": "تسجيل الدخول",

      "create.title": "إنشاء مجموعة — TAMN",
      "create.heading": "إنشاء مجموعة",
      "create.sub": "أعطِ دائرتك اسمًا وأخبرنا بعدد الأشخاص المتوقعين.",
      "create.name": "اسم المجموعة",
      "create.expected": "عدد الأعضاء المتوقع",
      "create.expectedHint": "يمكنك تغيير ذلك لاحقًا.",
      "create.submit": "إنشاء المجموعة",
      "create.resultTitle": "مجموعتك جاهزة",
      "create.resultSub": "شارك هذا الرمز أو الرابط مع من تثق بهم.",
      "create.inviteCode": "رمز الدعوة",
      "create.inviteLink": "رابط الدعوة",
      "create.copyCode": "نسخ الرمز",
      "create.copyLink": "نسخ رابط الدعوة",
      "create.openGroup": "فتح المجموعة",

      "join.title": "الانضمام لمجموعة — TAMN",
      "join.heading": "الانضمام إلى مجموعة",
      "join.sub": "استخدم رمز الدعوة أو افتح رابط الدعوة المشارك.",
      "join.method1Title": "الطريقة 1 — رمز الدعوة",
      "join.method2Title": "الطريقة 2 — رابط الدعوة",
      "join.code": "رمز من ستة أحرف",
      "join.name": "اسمك في هذه المجموعة",
      "join.linkCode": "رمز الدعوة من الرابط",
      "join.linkHint": "افتح رابط دعوة مشاركًا للانضمام تلقائيًا. إذا استلمت رابطًا، فقد تم تحميله أدناه.",
      "join.submit": "الانضمام للمجموعة",

      "groups.title": "مجموعاتي — TAMN",
      "groups.heading": "مجموعاتي",
      "groups.sub": "كل الدوائر التي تنتمي إليها.",
      "groups.createCta": "إنشاء مجموعة",
      "groups.joinCta": "الانضمام لمجموعة",
      "groups.loading": "جارٍ تحميل المجموعات…",
      "groups.emptyTitle": "لا توجد مجموعات بعد",
      "groups.emptyText": "أنشئ مجموعتك الأولى أو انضم إلى واحدة برمز الدعوة.",

      "groupPage.title": "مجموعة — TAMN",
      "groupPage.loading": "جارٍ تحميل المجموعة…",
      "groupPage.editGroup": "تعديل المجموعة",
      "groupPage.leaveGroup": "مغادرة المجموعة",
      "groupPage.yourStatus": "حالتك:",
      "groupPage.awaiting": "بانتظار التأكيد",
      "groupPage.imSafe": "أنا بخير",
      "groupPage.editStatus": "تعديل",
      "groupPage.myProfile": "ملفي الشخصي",
      "groupPage.editProfile": "تعديل الملف",
      "groupPage.saveProfile": "حفظ الملف",
      "groupPage.members": "الأعضاء",
      "groupPage.editGroupTitle": "تعديل المجموعة",
      "groupPage.saveChanges": "حفظ التغييرات",
      "groupPage.regenHint": "إعادة توليد رمز الدعوة؟ الرمز والرابط القديمان سيتوقفان عن العمل.",
      "groupPage.regen": "توليد رمز جديد",
      "groupPage.safe": "بخير",
      "groupPage.awaitingShort": "بانتظار التأكيد",
      "groupPage.lastConfirmed": "آخر تأكيد",
      "groupPage.confirmAgain": "تأكيد مجددًا",
      "groupPage.you": "أنت",
      "groupPage.owner": "مالك",
      "groupPage.membersCount": "إجمالي",
      "groupPage.noProfile": "لا يوجد ملف بعد. اضغط \"تعديل الملف\" لإضافة معلوماتك.",
      "groupPage.leaveConfirm": "مغادرة هذه المجموعة؟",
      "groupPage.safeToast": "تم تسجيلك كبخير.",
      "groupPage.profileSaved": "تم حفظ الملف.",
      "groupPage.groupUpdated": "تم تحديث المجموعة.",
      "groupPage.codeRegenerated": "تم توليد رمز جديد.",
      "groupPage.youLeft": "لقد غادرت المجموعة.",
      "groupPage.statusUpdated": "تم تحديث الحالة.",
      "groupPage.statusUpdateFailed": "فشل تحديث الحالة.",

      "profile.fullName": "الاسم الكامل",
      "profile.age": "العمر",
      "profile.phone": "رقم الهاتف",
      "profile.blood": "فصيلة الدم",
      "profile.bloodUnknown": "أفضل عدم الذكر",
      "profile.hasCondition": "هل لديك حالة طبية؟",
      "profile.conditionDetails": "تفاصيل الحالة الطبية",
      "profile.medication": "الأدوية الحالية",

      "groupsCard.members": "أعضاء",
      "groupsCard.safe": "بخير",
      "groupsCard.youSafe": "أنت بخير",
      "groupsCard.awaiting": "بانتظار تأكيدك",
      "groupsCard.open": "فتح المجموعة",
      "groupsCard.leave": "مغادرة المجموعة",
      "groupsCard.owner": "مالك",

      "adminLogin.title": "دخول الأدمن — TAMN",
      "adminLogin.heading": "دخول المسؤول",
      "adminLogin.sub": "منطقة مقيدة. للمصرح لهم فقط.",
      "adminLogin.username": "اسم المستخدم",
      "adminLogin.password": "كلمة المرور",
      "adminLogin.submit": "دخول",

      "adminDash.title": "لوحة المسؤول — TAMN",
      "adminDash.badge": "أدمن",
      "adminDash.overview": "نظرة عامة",
      "adminDash.heading": "نظرة عامة على المنصة",
      "adminDash.sub": "إحصاءات أساسية وإدارة. لا تُعرض البيانات الطبية الحساسة هنا.",
      "adminDash.loading": "جارٍ تحميل الإحصاءات…",
      "adminDash.statUsers": "المستخدمون المسجلون",
      "adminDash.statGroups": "إجمالي المجموعات",
      "adminDash.statMemberships": "إجمالي العضويات",
      "adminDash.statSafe": "الأعضاء الآمنون",
      "adminDash.groupsTable": "المجموعات",
      "adminDash.usersTable": "المستخدمون",
      "adminDash.colName": "الاسم",
      "adminDash.colOwner": "المالك",
      "adminDash.colMembers": "الأعضاء",
      "adminDash.colSafe": "آمنون",
      "adminDash.colCreated": "تاريخ الإنشاء",
      "adminDash.colActions": "إجراءات",
      "adminDash.colEmail": "البريد الإلكتروني",
      "adminDash.colProvider": "طريقة الدخول",
      "adminDash.delete": "حذف",
      "adminDash.deleteGroupConfirm": "حذف هذه المجموعة وعضوياتها؟",
      "adminDash.deleteUserConfirm": "حذف حساب هذا المستخدم؟",
      "adminDash.groupDeleted": "تم حذف المجموعة.",
      "adminDash.userDeleted": "تم حذف المستخدم.",
      "adminDash.total": "الإجمالي",

      "errors.generic": "حدث خطأ ما. يرجى المحاولة مرة أخرى.",
      "errors.invalidEmail": "البريد الإلكتروني غير صالح.",
      "errors.userNotFound": "لا يوجد حساب بهذا البريد.",
      "errors.wrongPassword": "كلمة المرور غير صحيحة.",
      "errors.invalidCredential": "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
      "errors.emailInUse": "يوجد حساب بهذا البريد بالفعل.",
      "errors.weakPassword": "كلمة المرور ضعيفة. استخدم 8 أحرف على الأقل.",
      "errors.tooManyRequests": "محاولات كثيرة. يرجى المحاولة لاحقًا.",
      "errors.popupClosed": "تم إلغاء تسجيل الدخول.",
      "errors.popupBlocked": "متصفحك منع نافذة تسجيل الدخول.",
      "errors.accountExistsDifferent": "هذا البريد مرتبط بطريقة دخول أخرى.",
      "errors.network": "خطأ في الشبكة. تحقق من اتصالك وحاول مجددًا.",
      "errors.permissionDenied": "ليس لديك صلاحية لفعل ذلك.",
      "errors.unauthenticated": "يرجى تسجيل الدخول مجددًا.",
      "errors.missingEmailPassword": "يرجى إدخال البريد وكلمة المرور.",
      "errors.enterEmailFirst": "أدخل بريدك أولًا ثم اضغط \"نسيت كلمة المرور\".",
      "errors.enterFullName": "يرجى إدخال اسمك الكامل.",
      "errors.enterEmail": "يرجى إدخال بريدك الإلكتروني.",
      "errors.passwordMin": "كلمة المرور يجب أن تكون 8 أحرف على الأقل.",
      "errors.passwordMismatch": "كلمتا المرور غير متطابقتين.",
      "errors.groupNameRange": "اسم المجموعة يجب أن يكون بين 2 و60 حرفًا.",
      "errors.expectedRange": "عدد الأعضاء المتوقع يجب أن يكون بين 1 و500.",
      "errors.codeFormat": "الرمز يجب أن يكون 6 أحرف أو أرقام بالضبط.",
      "errors.enterGroupName": "يرجى إدخال اسمك في هذه المجموعة.",
      "errors.fullNameRequired": "الاسم الكامل مطلوب.",
      "errors.missingGroupId": "معرّف المجموعة مفقود.",
      "errors.firebaseNotConfigured": "Firebase غير مهيأ. تحقق من متغيرات البيئة.",
      "errors.notAuthenticated": "غير مصادق.",
      "errors.failedCreateGroup": "فشل إنشاء المجموعة.",
      "errors.failedJoinGroup": "فشل الانضمام للمجموعة.",
      "errors.failedLeaveGroup": "فشل مغادرة المجموعة.",
      "errors.failedLoadGroups": "فشل تحميل المجموعات.",
      "errors.failedLoadGroup": "فشل تحميل المجموعة.",
      "errors.failedSaveProfile": "فشل حفظ الملف.",
      "errors.failedUpdateGroup": "فشل تحديث المجموعة.",
      "errors.failedRegenCode": "فشل توليد رمز جديد.",
      "errors.enterUsernamePassword": "أدخل اسم المستخدم وكلمة المرور.",
      "errors.invalidCredentials": "بيانات الدخول غير صحيحة.",
      "errors.failedLoadDashboard": "فشل تحميل لوحة التحكم.",
      "errors.failedDeleteGroup": "فشل حذف المجموعة.",
      "errors.failedDeleteUser": "فشل حذف المستخدم.",
      "errors.passwordResetSent": "تم إرسال بريد إعادة تعيين كلمة المرور.",
      "errors.groupCreated": "تم إنشاء المجموعة.",
      "errors.joinedGroup": "تم الانضمام للمجموعة."
    },

    en: {
      "common.or": "or",
      "common.show": "Show",
      "common.hide": "Hide",
      "common.cancel": "Cancel",
      "common.yes": "Yes",
      "common.no": "No",
      "common.copyFailed": "Copy failed.",
      "common.codeCopied": "Code copied.",
      "common.linkCopied": "Link copied.",
      "common.requestFailed": "Request failed",

      "nav.home": "Home",
      "nav.how": "How it works",
      "nav.emergency": "Emergency",
      "nav.groups": "My Groups",
      "nav.create": "Create",
      "nav.join": "Join",
      "nav.login": "Log in",
      "nav.signup": "Sign up",
      "nav.logout": "Log out",

      "home.title": "TAMN — Reassure the ones you love",
      "home.pill": "Emergency check-in platform",
      "home.headline": "Reassure the people you love when it matters most.",
      "home.tagline": "In times of danger, reassure the ones you love that you are safe.",
      "home.lead": "TAMN helps families, friends, and trusted groups confirm their safety during fires, accidents, and disasters — instantly and privately.",
      "home.createCta": "Create a Group",
      "home.joinCta": "Join a Group",
      "home.mockTitle": "Family Circle",
      "home.mockSara": "Sara — Safe · 2 min ago",
      "home.mockOmar": "Omar — Safe · 5 min ago",
      "home.mockLina": "Lina — Awaiting",
      "home.mockButton": "I'm Safe",
      "home.howTitle": "How TAMN works",
      "home.howSub": "Three simple steps to keep your circle informed.",
      "home.step1Title": "Create a group",
      "home.step1Text": "Set up a private group for your family or trusted circle in seconds.",
      "home.step2Title": "Invite members",
      "home.step2Text": "Share a six-character code or a private invitation link.",
      "home.step3Title": "Confirm safety",
      "home.step3Text": "Tap \"I'm Safe\" and everyone sees your status in real time.",
      "home.emergencyTitle": "Emergency numbers",
      "home.emergencySub": "In a real emergency, contact emergency services directly first.",

      "emg.fire": "Fire Department",
      "emg.ambulance": "Ambulance",
      "emg.police": "Police",
      "emg.electricity": "Electricity Emergency",
      "emg.gas": "Gas Emergency",

      "footer.tagline": "Private emergency check-ins for the people who matter.",
      "footer.create": "Create a Group",
      "footer.join": "Join a Group",
      "footer.rights": "All rights reserved.",

      "login.title": "Log in — TAMN",
      "login.heading": "Welcome back",
      "login.sub": "Log in to check on your groups.",
      "login.google": "Continue with Google",
      "login.apple": "Continue with Apple",
      "login.email": "Email",
      "login.password": "Password",
      "login.remember": "Remember me",
      "login.forgot": "Forgot password?",
      "login.submit": "Log in",
      "login.newHere": "New to TAMN?",
      "login.createAccount": "Create an account",

      "signup.title": "Sign up — TAMN",
      "signup.heading": "Create your account",
      "signup.sub": "Join TAMN and keep your circle informed.",
      "signup.google": "Continue with Google",
      "signup.apple": "Continue with Apple",
      "signup.name": "Full name",
      "signup.email": "Email",
      "signup.password": "Password",
      "signup.passwordHint": "At least 8 characters.",
      "signup.confirm": "Confirm password",
      "signup.submit": "Create account",
      "signup.haveAccount": "Already have an account?",
      "signup.login": "Log in",

      "create.title": "Create a Group — TAMN",
      "create.heading": "Create a group",
      "create.sub": "Give your circle a name and tell us how many people you expect.",
      "create.name": "Group name",
      "create.expected": "Expected members",
      "create.expectedHint": "You can change this later.",
      "create.submit": "Create group",
      "create.resultTitle": "Your group is ready",
      "create.resultSub": "Share this code or link with the people you trust.",
      "create.inviteCode": "Invitation code",
      "create.inviteLink": "Invitation link",
      "create.copyCode": "Copy Code",
      "create.copyLink": "Copy Invitation Link",
      "create.openGroup": "Open group",

      "join.title": "Join a Group — TAMN",
      "join.heading": "Join a group",
      "join.sub": "Use an invitation code or open a shared invitation link.",
      "join.method1Title": "Method 1 — Invitation code",
      "join.method2Title": "Method 2 — Invitation link",
      "join.code": "Six-character code",
      "join.name": "Your name in this group",
      "join.linkCode": "Invitation code from link",
      "join.linkHint": "Open a shared invitation link to join automatically. If you received a link, it is already loaded below.",
      "join.submit": "Join group",

      "groups.title": "My Groups — TAMN",
      "groups.heading": "My groups",
      "groups.sub": "All the circles you belong to.",
      "groups.createCta": "Create a Group",
      "groups.joinCta": "Join a Group",
      "groups.loading": "Loading groups…",
      "groups.emptyTitle": "No groups yet",
      "groups.emptyText": "Create your first group or join one with an invitation code.",

      "groupPage.title": "Group — TAMN",
      "groupPage.loading": "Loading group…",
      "groupPage.editGroup": "Edit group",
      "groupPage.leaveGroup": "Leave group",
      "groupPage.yourStatus": "Your status:",
      "groupPage.awaiting": "Awaiting confirmation",
      "groupPage.imSafe": "I'm Safe",
      "groupPage.editStatus": "Edit",
      "groupPage.myProfile": "My profile",
      "groupPage.editProfile": "Edit profile",
      "groupPage.saveProfile": "Save profile",
      "groupPage.members": "Members",
      "groupPage.editGroupTitle": "Edit group",
      "groupPage.saveChanges": "Save changes",
      "groupPage.regenHint": "Regenerate the invitation code? The old code and link will stop working.",
      "groupPage.regen": "Generate new code",
      "groupPage.safe": "Safe",
      "groupPage.awaitingShort": "Awaiting confirmation",
      "groupPage.lastConfirmed": "last confirmed",
      "groupPage.confirmAgain": "Confirm again",
      "groupPage.you": "You",
      "groupPage.owner": "Owner",
      "groupPage.membersCount": "total",
      "groupPage.noProfile": "No profile yet. Click \"Edit profile\" to add your information.",
      "groupPage.leaveConfirm": "Leave this group?",
      "groupPage.safeToast": "Marked as safe.",
      "groupPage.profileSaved": "Profile saved.",
      "groupPage.groupUpdated": "Group updated.",
      "groupPage.codeRegenerated": "New code generated.",
      "groupPage.youLeft": "You left the group.",
      "groupPage.statusUpdated": "Status updated.",
      "groupPage.statusUpdateFailed": "Failed to update status.",

      "profile.fullName": "Full name",
      "profile.age": "Age",
      "profile.phone": "Phone number",
      "profile.blood": "Blood type",
      "profile.bloodUnknown": "Prefer not to say",
      "profile.hasCondition": "Do you have a medical condition?",
      "profile.conditionDetails": "Medical condition details",
      "profile.medication": "Current medication",

      "groupsCard.members": "members",
      "groupsCard.safe": "safe",
      "groupsCard.youSafe": "You are safe",
      "groupsCard.awaiting": "Awaiting your confirmation",
      "groupsCard.open": "Open Group",
      "groupsCard.leave": "Leave Group",
      "groupsCard.owner": "Owner",

      "adminLogin.title": "Admin Login — TAMN",
      "adminLogin.heading": "Admin access",
      "adminLogin.sub": "Restricted area. Authorized personnel only.",
      "adminLogin.username": "Username",
      "adminLogin.password": "Password",
      "adminLogin.submit": "Sign in",

      "adminDash.title": "Admin Dashboard — TAMN",
      "adminDash.badge": "Admin",
      "adminDash.overview": "Overview",
      "adminDash.heading": "Platform overview",
      "adminDash.sub": "Basic statistics and management. Sensitive medical data is not shown here.",
      "adminDash.loading": "Loading statistics…",
      "adminDash.statUsers": "Registered users",
      "adminDash.statGroups": "Total groups",
      "adminDash.statMemberships": "Total memberships",
      "adminDash.statSafe": "Safe members",
      "adminDash.groupsTable": "Groups",
      "adminDash.usersTable": "Users",
      "adminDash.colName": "Name",
      "adminDash.colOwner": "Owner",
      "adminDash.colMembers": "Members",
      "adminDash.colSafe": "Safe",
      "adminDash.colCreated": "Created",
      "adminDash.colActions": "Actions",
      "adminDash.colEmail": "Email",
      "adminDash.colProvider": "Provider",
      "adminDash.delete": "Delete",
      "adminDash.deleteGroupConfirm": "Delete this group and its memberships?",
      "adminDash.deleteUserConfirm": "Delete this user account?",
      "adminDash.groupDeleted": "Group deleted.",
      "adminDash.userDeleted": "User deleted.",
      "adminDash.total": "total",

      "errors.generic": "Something went wrong. Please try again.",
      "errors.invalidEmail": "That email address looks invalid.",
      "errors.userNotFound": "No account found with that email.",
      "errors.wrongPassword": "Incorrect password.",
      "errors.invalidCredential": "Incorrect email or password.",
      "errors.emailInUse": "An account with this email already exists.",
      "errors.weakPassword": "Password is too weak. Use at least 8 characters.",
      "errors.tooManyRequests": "Too many attempts. Please try again later.",
      "errors.popupClosed": "Sign-in was cancelled.",
      "errors.popupBlocked": "Your browser blocked the sign-in popup.",
      "errors.accountExistsDifferent": "This email is already linked to another sign-in method.",
      "errors.network": "Network error. Check your connection and try again.",
      "errors.permissionDenied": "You do not have permission to do that.",
      "errors.unauthenticated": "Please log in again.",
      "errors.missingEmailPassword": "Please enter your email and password.",
      "errors.enterEmailFirst": "Enter your email above, then click \"Forgot password\".",
      "errors.enterFullName": "Please enter your full name.",
      "errors.enterEmail": "Please enter your email address.",
      "errors.passwordMin": "Password must be at least 8 characters.",
      "errors.passwordMismatch": "Passwords do not match.",
      "errors.groupNameRange": "Group name must be 2–60 characters.",
      "errors.expectedRange": "Expected members must be between 1 and 500.",
      "errors.codeFormat": "Code must be exactly 6 letters or digits.",
      "errors.enterGroupName": "Please enter your name in this group.",
      "errors.fullNameRequired": "Full name is required.",
      "errors.missingGroupId": "Missing group id.",
      "errors.firebaseNotConfigured": "Firebase is not configured. Check environment variables.",
      "errors.notAuthenticated": "Not authenticated.",
      "errors.failedCreateGroup": "Failed to create group.",
      "errors.failedJoinGroup": "Failed to join group.",
      "errors.failedLeaveGroup": "Failed to leave group.",
      "errors.failedLoadGroups": "Failed to load groups.",
      "errors.failedLoadGroup": "Failed to load group.",
      "errors.failedSaveProfile": "Failed to save profile.",
      "errors.failedUpdateGroup": "Failed to update group.",
      "errors.failedRegenCode": "Failed to regenerate code.",
      "errors.enterUsernamePassword": "Enter username and password.",
      "errors.invalidCredentials": "Invalid credentials.",
      "errors.failedLoadDashboard": "Failed to load dashboard.",
      "errors.failedDeleteGroup": "Failed to delete group.",
      "errors.failedDeleteUser": "Failed to delete user.",
      "errors.passwordResetSent": "Password reset email sent.",
      "errors.groupCreated": "Group created.",
      "errors.joinedGroup": "Joined group."
    }
  };

  const LANG_KEY = "tamn_lang";

  function getSavedLang() {
    try {
      const v = localStorage.getItem(LANG_KEY);
      if (v === "en" || v === "ar") return v;
    } catch (e) {}
    return "ar";
  }

  function t(key) {
    const lang = getSavedLang();
    const dict = DICT[lang] || DICT.ar;
    if (dict && dict[key] !== undefined) return dict[key];
    const fallback = DICT.ar && DICT.ar[key];
    return fallback !== undefined ? fallback : key;
  }

  function applyLanguage(lang) {
    const l = lang === "en" ? "en" : "ar";
    try {
      localStorage.setItem(LANG_KEY, l);
    } catch (e) {}
    document.documentElement.setAttribute("lang", l);
    document.documentElement.setAttribute("dir", l === "ar" ? "rtl" : "ltr");

    const dict = DICT[l] || DICT.ar;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      const key = el.getAttribute("data-i18n");
      if (dict[key] !== undefined) el.textContent = dict[key];
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      const key = el.getAttribute("data-i18n-placeholder");
      if (dict[key] !== undefined) el.setAttribute("placeholder", dict[key]);
    });

    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      const key = el.getAttribute("data-i18n-aria");
      if (dict[key] !== undefined) el.setAttribute("aria-label", dict[key]);
    });

    const pwToggles = document.querySelectorAll(".pw-toggle");
    pwToggles.forEach(function (btn) {
      const targetId = btn.getAttribute("data-target");
      const target = targetId ? document.getElementById(targetId) : null;
      const isPassword = !target || target.getAttribute("type") === "password";
      btn.textContent = isPassword ? t("common.show") : t("common.hide");
    });

    const toggle = document.getElementById("langToggle");
    if (toggle) {
      toggle.textContent = l === "ar" ? "EN" : "AR";
      toggle.setAttribute("aria-label", l === "ar" ? "Switch to English" : "التبديل إلى العربية");
    }

    try {
      document.cookie = "tamn_lang=" + l + "; path=/; max-age=31536000; SameSite=Lax";
    } catch (e) {}

    window.dispatchEvent(new CustomEvent("tamn:langchange", { detail: { lang: l } }));
  }

  function toggleLanguage() {
    const current = getSavedLang();
    applyLanguage(current === "ar" ? "en" : "ar");
  }

  function initLanguage() {
    applyLanguage(getSavedLang());
    const toggle = document.getElementById("langToggle");
    if (toggle) toggle.addEventListener("click", toggleLanguage);
  }

  window.TAMN_I18N = {
    t: t,
    applyLanguage: applyLanguage,
    getSavedLang: getSavedLang,
    toggleLanguage: toggleLanguage,
    initLanguage: initLanguage,
    dict: DICT
  };

  document.addEventListener("DOMContentLoaded", function () {
    initLanguage();
  });
})();

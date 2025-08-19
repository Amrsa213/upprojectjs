"use strict"; // הפעלת מצב קפדני של JavaScript למניעת טעויות נפוצות

// יצירת מודול Contacts באמצעות IIFE (פונקציה שמופעלת מיידית)
const Contacts = (() => {
  // מערך פרטי לאחסון אנשי הקשר - נגיש רק בתוך המודול
  let contacts = [];

  // פונקציית אימות: בודקת שמספר הטלפון מכיל רק ספרות
  // מקבלת: מחרוזת של מספר טלפון
  // מחזירה: אמת אם המחרוזת מכילה רק ספרות, אחרת שקר
  const validatePhoneNumber = (phone) => /^\d+$/.test(phone);

  // פונקציית אימות: בודקת אם השם כבר קיים במערך
  // מקבלת: שם לאיש קשר, ומזהה לאיש קשר קיים (לא חובה)
  // מחזירה: אמת אם השם ייחודי, שקר אם קיים כבר
  const isNameUnique = (name, excludeId = null) =>
    !contacts.some(contact =>
      contact.name.toLowerCase() === name.toLowerCase() &&
      contact.id !== excludeId
    );

  // טעינת אנשי קשר ראשוניים למערך
  const loadInitialContacts = () => {
    contacts = [
      // כל איש קשר הוא אובייקט עם פרטים
      {
        id: 1, // מזהה ייחודי
        name: "Bertle Yates", // שם מלא
        phone: "0501234567", // מספר טלפון (רק ספרות)
        email: "", // אימייל (יכול להיות ריק)
        address: "", // כתובת (יכול להיות ריק)
        notes: "", // הערות (יכול להיות ריק)
        tags: "", // תגיות מופרדות בפסיקים (יכול להיות ריק)
        favorite: false, // האם מועדף (בוליאני)
        createdAt: new Date() // תאריך יצירת הרשומה
      },
      // ... (אותה מבנה לשאר אנשי הקשר ההתחלתיים)

      { id: 2, name: "Hester Hogan", phone: "0502345678", email: "", address: "", notes: "", tags: "", favorite: false, createdAt: new Date() },
      { id: 3, name: "Larry Little", phone: "0503456789", email: "", address: "", notes: "", tags: "", favorite: false, createdAt: new Date() },
      { id: 4, name: "Sean Walsh", phone: "0504567890", email: "", address: "", notes: "", tags: "", favorite: false, createdAt: new Date() }
    ];
  };

  // פונקציה לקבלת כל אנשי הקשר
  // מחזירה: עותק של מערך אנשי הקשר (למניעת שינויים מבחוץ)
  const getAllContacts = () => [...contacts];

  // הוספת איש קשר חדש עם אימותים
  // מקבלת: אובייקט עם נתוני איש הקשר
  // מחזירה: את איש הקשר שנוסף
  // זורקת: שגיאה אם האימות נכשל
  const addContact = (contactData) => {
    // אימות מספר טלפון - חייב להכיל רק ספרות
    if (!validatePhoneNumber(contactData.phone)) {
      throw new Error(' only numbers  ');
    }

    // אימות שהשם ייחודי - לא קיים כבר במערך
    if (!isNameUnique(contactData.name)) {
      throw new Error('A contact with this name already exists');
    }

    // יצירת אובייקט איש קשר חדש עם נתונים נוספים
    const newContact = {
      ...contactData, // פרטי איש הקשר שהתקבלו
      id: Date.now(), // מזהה ייחודי מבוסס זמן
      createdAt: new Date(), // תאריך יצירה
      updatedAt: new Date() // תאריך עדכון
    };

    // הוספת איש הקשר החדש למערך
    contacts.push(newContact);
    return newContact;
  };

  // עדכון איש קשר קיים
  // מקבלת: מזהה איש קשר ונתונים מעודכנים
  // מחזירה: אמת אם העדכון הצליח, שקר אם לא
  // זורקת: שגיאה אם האימות נכשל
  const updateContact = (id, updatedData) => {
    // חיפוש האינדקס של איש הקשר במערך
    const index = contacts.findIndex(c => c.id === id);

    // אם נמצא איש הקשר
    if (index !== -1) {
      // אימות מספר טלפון אם הוא קיים בנתונים המעודכנים
      if (updatedData.phone && !validatePhoneNumber(updatedData.phone)) {
        throw new Error('מספר הטלפון יכול להכיל רק ספרות');
      }

      // אימות שהשם ייחודי (לא כולל את האיש קשר הנוכחי)
      if (updatedData.name && !isNameUnique(updatedData.name, id)) {
        throw new Error('כבר קיים איש קשר עם שם זה');
      }

      // עדכון הנתונים תוך שמירת הנתונים הקיימים שלא השתנו
      contacts[index] = {
        ...contacts[index], // הנתונים הקיימים
        ...updatedData, // הנתונים המעודכנים
        updatedAt: new Date() // עדכון תאריך עדכון
      };
      return true;
    }
    return false;
  };

  // מחיקת איש קשר
  // מקבלת: מזהה איש קשר למחיקה
  const deleteContact = (id) => {
    // סינון המערך - השארת כל האנשי קשר פרט לזה עם המזהה המתאים
    contacts = contacts.filter(c => c.id !== id);
  };

  // איפוס כל אנשי הקשר - ריקון המערך
  const clearAllContacts = () => {
    contacts = [];
  };

  // חיפוש אנשי קשר לפי מחרוזת
  // מקבלת: מחרוזת חיפוש
  // מחזירה: מערך עם תוצאות החיפוש
  const searchContacts = (term) => {
    const lowerTerm = term.toLowerCase(); // המרה לאותיות קטנות לחיפוש לא תלוי רישיות
    return contacts.filter(contact =>
      // חיפוש בשם (לא תלוי רישיות)
      contact.name.toLowerCase().includes(lowerTerm) ||
      // חיפוש במספר טלפון (תלוי רישיות כי זה מספר)
      contact.phone.includes(term) ||
      // חיפוש בתגיות אם קיימות (לא תלוי רישיות)
      (contact.tags && contact.tags.toLowerCase().includes(lowerTerm))
    );
  };

  // חשיפת הפונקציות הציבוריות של המודול
  return {
    loadInitialContacts,
    getAllContacts,
    addContact,
    updateContact,
    deleteContact,
    clearAllContacts,
    searchContacts,
    validatePhoneNumber,
    isNameUnique
  };
})();
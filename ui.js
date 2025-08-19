"use strict";

// הגדרת מודול UI באמצעות IIFE
const UI = (() => {
  // משתנים פרטיים למודול - מאחסנים אלמנטי DOM
  let contactsList, contactCount, searchInput, addContactBtn, clearAllBtn, toggleEffectBtn;
  let viewPopup, formPopup, contactDetails, contactForm, formTitle, nameInput, phoneInput, editIdInput;

  // פונקציית אתחול ראשית - נקרא פעם אחת בהעלאת הדף
  const init = () => {
    cacheDOM(); // טוען את כל האלמנטים מהדף
    bindEvents(); // מחבר את כל האירועים לאלמנטים
  };

  // פונקציה לשמירת הפניות לאלמנטי DOM במשתנים
  const cacheDOM = () => {
    contactsList = document.getElementById('contacts-list'); // רשימת אנשי הקשר
    contactCount = document.getElementById('contact-count'); // מונה אנשי הקשר
    searchInput = document.getElementById('search'); // תיבת חיפוש
    addContactBtn = document.getElementById('add-contact'); // כפתור הוספה
    clearAllBtn = document.getElementById('clear-all'); // כפתור ניקוי הכל
    toggleEffectBtn = document.getElementById('toggle-effect'); // כפתור אפקט מיוחד
    viewPopup = document.getElementById('view-popup'); // פופאפ צפייה בפרטים
    formPopup = document.getElementById('form-popup'); // פופאפ טופס
    contactDetails = document.getElementById('contact-details'); // אזור פרטים בפופאפ
    contactForm = document.getElementById('contact-form'); // הטופס עצמו
    formTitle = document.getElementById('form-title'); // כותרת הטופס
    nameInput = document.getElementById('name'); // שדה שם
    phoneInput = document.getElementById('phone'); // שדה טלפון
    editIdInput = document.getElementById('edit-id'); // שדה נסתר לאחסון ID בעריכה
    
  };

  // פונקציה לחיבור אירועים לאלמנטים
  const bindEvents = () => {

    // אירוע חיפוש בזמן אמת
    searchInput.addEventListener('input', handleSearch);

    // אירוע לחיצה על כפתור הוספה
    addContactBtn.addEventListener('click', openAddForm);

    // אירוע לחיצה על כפתור מחיקת הכל
    clearAllBtn.addEventListener('click', confirmClearAll);

    // אירוע לחיצה על כפתור אפקט מיוחד
    toggleEffectBtn.addEventListener('click', toggleSpecialEffect);

    // אירוע שליחת טופס
    contactForm.addEventListener('submit', handleFormSubmit);

    // אירועי סגירה לפופאפים
    document.querySelectorAll('.close-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        viewPopup.style.display = 'none';
        formPopup.style.display = 'none';
      });
    });

    // Event Delegation לרשימת אנשי הקשר
    contactsList.addEventListener('click', (e) => {
      // מציאת אלמנט איש הקשר הקרוב ביותר שנקלקח
      const contactItem = e.target.closest('.contact-item');
      if (!contactItem) return; // אם לא קלקח על איש קשר - יציאה

      // קבלת מזהה איש הקשר והאובייקט המתאים
      const contactId = parseInt(contactItem.dataset.id);
      const contact = Contacts.getAllContacts().find(c => c.id === contactId);

      // טיפול בלחיצה על כפתור צפייה
      if (e.target.classList.contains('view-btn')) {
        showContactDetails(contact);
      }
      // טיפול בלחיצה על כפתור עריכה
      else if (e.target.classList.contains('edit-btn')) {
        openEditForm(contact);
      }
      // טיפול בלחיצה על כפתור מחיקה
      else if (e.target.classList.contains('delete-btn')) {
        confirmDeleteContact(contact);
      }
    });
  };

  // פונקציה לרנדור רשימת אנשי הקשר
  // מקבלת: מערך של אנשי קשר להצגה
  const renderContacts = (contactsToRender) => {
    // אם אין אנשי קשר - הצג הודעה מתאימה
    if (contactsToRender.length === 0) {
      contactsList.innerHTML = '<div class="empty-message">no contacts</div>';
      updateContactCount();
      return;
    }

    // מיון אנשי הקשר - מועדפים ראשונים, ואז לפי שם בסדר אלפביתי
    const sortedContacts = [...contactsToRender].sort((a, b) => {
      if (a.favorite && !b.favorite) return -1; // a מועדף - להציג ראשון
      if (!a.favorite && b.favorite) return 1;  // b מועדף - להציג ראשון
      return a.name.localeCompare(b.name); // מיון לפי שם
    });

    // ניקוי הרשימה הקיימת
    contactsList.innerHTML = '';

    // יצירת HTML עבור כל איש קשר
    sortedContacts.forEach(contact => {
      const contactElement = document.createElement('div');
      // הוספת מחלקות CSS לפי מצב (מועדף/לא מועדף)
      contactElement.className = `contact-item ${contact.favorite ? 'favorite' : ''}`;
      // שמירת המזהה באלמנט כנתון
      contactElement.dataset.id = contact.id;

      // בניית ה-HTML של איש הקשר
      contactElement.innerHTML = `
        <div class="contact-info">
          <div class="contact-name">${contact.name}</div>
          <div class="contact-phone">${contact.phone}</div>
        </div>
        <div class="contact-actions">
          <button class="action-btn view-btn">View</button>
          <button class="action-btn edit-btn">Edit</button>
          <button class="action-btn delete-btn delete">Delete</button>
        </div>
      `;

      // הוספת איש הקשר ל-DOM
      contactsList.appendChild(contactElement);
    });

    // עדכון מונה אנשי הקשר
    updateContactCount();
  };

  // עדכון מונה אנשי הקשר בתצוגה
  const updateContactCount = () => {
    const count = Contacts.getAllContacts().length;
    // הצגת המספר עם הטיה נכונה של המילה "איש קשר"
    contactCount.textContent = `${count === 1 ? 'Contact ' : 'Contacts '}   ${count} `;
  };



  // טיפול באירוע חיפוש
  const handleSearch = () => {
    const term = searchInput.value.trim(); // קבלת ערך החיפוש ללא רווחים מיותרים
    // הצגת תוצאות החיפוש או כל אנשי הקשר אם החיפוש ריק
    renderContacts(term ? Contacts.searchContacts(term) : Contacts.getAllContacts());
  };

  // הצגת פרטי איש קשר בפופאפ
  // מקבלת: אובייקט איש קשר להצגה
  const showContactDetails = (contact) => {
    // בניית HTML עם פרטים בסיסיים (שם וטלפון)
    let detailsHTML = `
      <div><strong>Name:</strong> ${contact.name}</div>
      <div><strong>Phone:</strong> ${contact.phone}</div>
      
      
    `;

    // הוספת שדות נוספים אם הם קיימים ולא ריקים
    if (contact.email) detailsHTML += `<div><strong>Email:</strong> ${contact.email}</div>`;
    if (contact.address) detailsHTML += `<div><strong>Adress:</strong> ${contact.address}</div>`;
    if (contact.notes) detailsHTML += `<div><strong>Note:</strong> ${contact.notes}</div>`;
    if (contact.tags) detailsHTML += `<div><strong>Tags:</strong> ${contact.tags}</div>`;
    if (contact.favorite) detailsHTML += `<div><strong>Favorite:</strong> Yes</div>`;

    // הצגת הפרטים בפופאפ והפעלתו    
     contactDetails.innerHTML = detailsHTML;
    viewPopup.style.display = 'flex';
  };

  // פתיחת טופס להוספת איש קשר חדש
  const openAddForm = () => {
     formTitle.textContent = 'Add contact'; // כותרת מתאימה
    contactForm.reset(); // איפוס הטופס
    editIdInput.value = ''; // איפוס מזהה עריכה
    formPopup.style.display = 'flex'; // הצגת הפופאפ
  };

  // פתיחת טופס לעריכת איש קשר קיים
  // מקבלת: אובייקט איש קשר לעריכה
  const openEditForm = (contact) => {
    formTitle.textContent = 'Edit '; // כותרת מתאימה
    // מילוי הטופס בנתונים הקיימים
    nameInput.value = contact.name;
    phoneInput.value = contact.phone;
    document.getElementById('email').value = contact.email || '';
    document.getElementById('address').value = contact.address || '';
    document.getElementById('notes').value = contact.notes || '';
    document.getElementById('tags').value = contact.tags || '';
    document.getElementById('favorite').checked = contact.favorite;
    editIdInput.value = contact.id; // שמירת המזהה לעריכה
    formPopup.style.display = 'flex'; // הצגת הפופאפ
  };

  // טיפול בשליחת טופס (הוספה או עריכה)
  // מקבלת: אובייקט אירוע
  const handleFormSubmit = (e) => {
    e.preventDefault(); // מניעת שליחת הטופס ורענון הדף

    // פונקציית עזר לקבלת ערך משדה טופס
    const getValue = (id) => document.getElementById(id).value.trim();

    // איסוף הנתונים מהטופס
    const name = getValue('name');
    const phone = getValue('phone');
    const email = getValue('email');
    const address = getValue('address');
    const notes = getValue('notes');
    const tags = getValue('tags');
    const favorite = document.getElementById('favorite').checked;
    const id = parseInt(getValue('edit-id'));

    try {
      // בדיקת שדות חובה - שם ומספר טלפון
      if (!name || !phone) {
        throw new Error('שם ומספר טלפון הם שדות חובה');
      }

      // אימות שמספר הטלפון מכיל רק ספרות
      if (!Contacts.validatePhoneNumber(phone)) {
        throw new Error('only numbers ');
      }

      // אימות שהשם ייחודי
      const isEditMode = !!id; // האם במצב עריכה (יש ID)
      if ((!isEditMode && !Contacts.isNameUnique(name)) ||
        (isEditMode && !Contacts.isNameUnique(name, id))) {
        throw new Error('A contact with this name already exists.');
      }

      // יצירת אובייקט עם נתוני איש הקשר
      const contactData = { name, phone, email, address, notes, tags, favorite };

      // אם יש ID - זה עריכה, אחרת - הוספה חדשה
      if (id) {
        Contacts.updateContact(id, contactData);
      } else {
        Contacts.addContact(contactData);
      }

      // רענון התצוגה וסגירת הפופאפ
      renderContacts(Contacts.getAllContacts());
      formPopup.style.display = 'none';
    } catch (error) {
      // הצגת הודעת שגיאה למשתמש
      alert(error.message);
    }
  };

  // אישור מחיקת איש קשר
  // מקבלת: אובייקט איש קשר למחיקה
  const confirmDeleteContact = (contact) => {
    if (confirm(`delete    ${contact.name}?`)) {
      Contacts.deleteContact(contact.id);
      renderContacts(Contacts.getAllContacts());
    }
  };

  // אישור מחיקת כל אנשי הקשר
  const confirmClearAll = () => {
    // אם אין אנשי קשר - אין מה למחוק
    if (Contacts.getAllContacts().length === 0) return;

    if (confirm(' Delete all ?')) {
      Contacts.clearAllContacts();
      renderContacts(Contacts.getAllContacts());
    }
  };

  // החלפת אפקט מיוחד (שינוי צבע רקע)
  const toggleSpecialEffect = () => {
    document.body.classList.toggle('special-effect');
  };

  // חשיפת הפונקציות הנחוצות החוצה
  return {
    init,
    renderContacts
  };
})();
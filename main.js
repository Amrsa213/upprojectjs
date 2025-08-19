"use strict"; // מצב קפדני של JavaScript - מפעיל הגבלות ותקנות נוספות

// מאזין לאירוע 'DOMContentLoaded' שמתרחש כשכל ה-DOM נטען
document.addEventListener('DOMContentLoaded', () => {

  // 1. אתחול ממשק המשתמש
  UI.init();

  // 2. טעינת אנשי הקשר הראשוניים
  Contacts.loadInitialContacts();

  // 3. הצגת כל אנשי הקשר בממשק
  UI.renderContacts(Contacts.getAllContacts());


});
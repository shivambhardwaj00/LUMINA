# Lumina – Full-Stack E-Commerce App

Lumina is an online store for modern tech gadgets. You can browse products, add them to a cart, check out, and see your orders. Everything is stored in MySQL and served by a Node.js and Express.js backend.

## Features

- **Shop:** browse the product catalogue
- **Cart and checkout:** add items, review the cart, place an order
- **Orders:** order storage in MySQL, with a page to view past orders
- **Accounts:** login and a profile page
- **Chatbot:** a help chatbot component on the storefront
- **REST APIs:** Express.js endpoints for order management, inventory tracking and automated reporting

## Tech Stack

| Part | Technology |
|------|------------|
| Backend | Node.js, Express.js |
| Database | MySQL |
| Frontend | HTML, CSS, JavaScript |

## Project Structure

```
lumina-ecommerce/
├── assets/         Product images
├── components/     Reusable parts (cart, chatbot)
├── db/             Database files (lumina.sql, users.json)
├── views/          Pages (home, shop, login, orders, profile)
├── app.js          Frontend logic
├── index.html      Main page
├── server.js       Express server and REST APIs
├── styles.css      Styling
└── run-server.bat  One-click start on Windows
```

## How to Run

You need [Node.js](https://nodejs.org) and [MySQL](https://dev.mysql.com/downloads/) installed.

1. **Clone the repository**
   ```
   git clone https://github.com/shivambhardwaj00/lumina-ecommerce.git
   cd lumina-ecommerce
   ```
2. **Install packages**
   ```
   npm install
   ```
3. **Create the database**
   Open MySQL Workbench (or the MySQL command line) and import `db/lumina.sql`. This creates the `lumina_db` database and its tables.
4. **Add your MySQL details**
   Open `server.js` and enter your MySQL host, user, password and database name (`lumina_db`).
5. **Start the server**
   ```
   node server.js
   ```
   On Windows you can also double-click `run-server.bat`.
6. **Open the app**
   Go to the address shown in the terminal in your browser.

## Notes

- `db/users.json` contains sample users for testing only.
- Never commit your real MySQL password. Use placeholder values in `server.js` before pushing to GitHub.

## Author

**Shivam Bhardwaj**
B.Tech Computer Science and Engineering, Galgotias University

- LinkedIn: [shivam-bhardwaj-401baa3b7](https://linkedin.com/in/shivam-bhardwaj-401baa3b7)
- GitHub: [shivambhardwaj00](https://github.com/shivambhardwaj00)
- Portfolio: [shivambhardwaj00.github.io](https://shivambhardwaj00.github.io)

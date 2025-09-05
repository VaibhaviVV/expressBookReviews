const express = require('express');
const axios = require('axios'); // for async requests
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;

const public_users = express.Router();

// Utility function: check if username exists
const doesExist = (username) => {
  let userswithsamename = users.filter((user) => {
    return user.username === username;
  });
  return userswithsamename.length > 0;
};

// Register user
public_users.post("/register", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (username && password) {
    if (!doesExist(username)) {
      users.push({ "username": username, "password": password });
      return res.status(200).json({ message: "User successfully registered. Now you can login" });
    } else {
      return res.status(409).json({ message: "User already exists!" });
    }
  } else {
    return res.status(400).json({ message: "Unable to register. Username and/or password not provided." });
  }
});


// ---------------------- ASYNC IMPLEMENTATIONS ---------------------- //

// Task 10: Get the book list available in the shop using async/await
public_users.get('/', async function (req, res) {
  try {
    const booksPromise = new Promise((resolve, reject) => {
      resolve(books);
    });
    const result = await booksPromise;
    return res.status(200).send(JSON.stringify(result, null, 4));
  } catch (err) {
    return res.status(500).json({ message: "Error fetching books" });
  }
});

// Task 11: Get book details based on ISBN using async/await
public_users.get('/isbn/:isbn', async function (req, res) {
  try {
    const isbn = req.params.isbn;
    const bookPromise = new Promise((resolve, reject) => {
      if (books[isbn]) {
        resolve(books[isbn]);
      } else {
        reject("Book not found");
      }
    });

    const result = await bookPromise;
    return res.status(200).send(JSON.stringify(result, null, 4));
  } catch (err) {
    return res.status(404).json({ message: err });
  }
});

// Task 12: Get book details based on Author using async/await
public_users.get('/author/:author', async function (req, res) {
  try {
    const author = req.params.author;

    const authorPromise = new Promise((resolve, reject) => {
      let filtered_books = [];
      let keys = Object.keys(books);

      keys.forEach((key) => {
        if (books[key].author === author) {
          filtered_books.push(books[key]);
        }
      });

      if (filtered_books.length > 0) {
        resolve(filtered_books);
      } else {
        reject("No books found for this author");
      }
    });

    const result = await authorPromise;
    return res.status(200).send(JSON.stringify(result, null, 4));
  } catch (err) {
    return res.status(404).json({ message: err });
  }
});

// Task 13: Get book details based on Title using async/await
public_users.get('/title/:title', async function (req, res) {
  try {
    const title = req.params.title;

    const titlePromise = new Promise((resolve, reject) => {
      let filtered_books = [];
      let keys = Object.keys(books);

      keys.forEach((key) => {
        if (books[key].title === title) {
          filtered_books.push(books[key]);
        }
      });

      if (filtered_books.length > 0) {
        resolve(filtered_books);
      } else {
        reject("No books found with this title");
      }
    });

    const result = await titlePromise;
    return res.status(200).send(JSON.stringify(result, null, 4));
  } catch (err) {
    return res.status(404).json({ message: err });
  }
});

// Get book reviews (unchanged, sync is fine)
public_users.get('/review/:isbn', function (req, res) {
  let isbn = req.params.isbn;
  if (books[isbn]) {
    return res.status(200).send(JSON.stringify(books[isbn].reviews, null, 4));
  } else {
    return res.status(404).json({ message: "Book not found" });
  }
});

module.exports.general = public_users;

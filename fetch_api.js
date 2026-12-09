// ============================================
// Module 1 - JavaScript: Fetching Data from an API
// Library API - LifeChoices API
// File: fetch_api.js
// Run with: node fetch_api.js
// ============================================

// TODO: Store the API's base URL in a constant
const API_BASE_URL = "https://matthew-dean-brown.github.io/lifechoices_api/";

// The published API exposes its collections together in index.json.
async function fetchJSON(path) {
  const url = new URL("index.json", API_BASE_URL);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${response.statusText} for ${url}`);
  }

  const data = await response.json();
  const [collectionName, id] = path.split("/").filter(Boolean);
  const collection = unwrap(data, collectionName);

  if (!Array.isArray(collection)) {
    throw new Error(`Collection "${collectionName}" was not found in the API response`);
  }
  if (id !== undefined) {
    const item = collection.find((entry) => String(entry.id) === id);
    if (!item) {
      throw new Error(`Request failed: 404 ${collectionName.slice(0, -1)} with id ${id} not found`);
    }
    return item;
  }

  return collection;
}

// Helper: API sometimes returns { books: [...] } or just [...]
function unwrap(data, collectionName) {
  if (Array.isArray(data)) return data;
  if (collectionName && Array.isArray(data[collectionName])) return data[collectionName];
  if (data.books) return data.books;
  if (data.authors) return data.authors;
  if (data.members) return data.members;
  if (data.loans) return data.loans;
  return data;
}

function getYear(book) {
  return book.year || book.published_year || book.publication_year || book.publishedYear || "Unknown year";
}

// ------------------------------------------------
// 1. TODO: Use fetch() with .then() to get all books and log them to the console
// ------------------------------------------------
fetch(new URL("index.json", API_BASE_URL))
  .then((response) => {
    if (!response.ok) {
      throw new Error(`Failed to fetch books: ${response.status} ${response.statusText}`);
    }
    return response;
  })
  .then((response) => response.json())
  .then((data) => {
    const books = unwrap(data, "books");
    console.log("📚 All Books (using .then()):", books);
  })
  .catch((error) => {
    console.error("❌ Error fetching books with .then():", error.message);
  });

// ------------------------------------------------
// 2. TODO: Rewrite the same request as an async function using async/await
// ------------------------------------------------
async function fetchAllBooks() {
  try {
    const data = await fetchJSON("/books");
    const books = unwrap(data, "books");
    console.log("📚 All Books (using async/await):", books);
    return books;
  } catch (error) {
    // TODO: Wrap your requests in try...catch and log a friendly error message
    console.error("❌ Oops! Something went wrong while fetching books:", error.message);
    return [];
  }
}

// ------------------------------------------------
// 3. TODO: Fetch a single book by its id and log its title and year using a template literal
// ------------------------------------------------
async function fetchSingleBook(bookId) {
  try {
    // Try /books/4 first (as in PDF example)
    let book = null;
    try {
      const data = await fetchJSON(`/books/${bookId}`);
      book = Array.isArray(data) ? data[0] : data;
    } catch (e) {
      // Fallback for static GitHub Pages API: fetch all books and find by id
      const allBooks = await fetchAllBooks();
      book = allBooks.find((b) => String(b.id) === String(bookId));
      if (!book) throw new Error(`Book with id ${bookId} not found: 404`);
    }

    if (!book) {
      throw new Error(`Book with id ${bookId} not found: 404`);
    }

    // TODO: Log title and year using a template literal
    console.log(`📖 Book ${book.id}: "${book.title}" was published in ${getYear(book)}`);
    return book;
  } catch (error) {
    console.error("❌ Oops! Could not fetch that single book:", error.message);
  }
}

// ------------------------------------------------
// 4. TODO: Check response.ok and throw an error if the request fails (test it with /books/999)
// ------------------------------------------------
async function fetchInvalidBook() {
  try {
    const book = await fetchJSON("/books/999");
    console.log(book);
  } catch (error) {
    console.error("❌ Friendly error - This book does not exist:", error.message);
    // Also show that our fallback logic correctly says it doesn't exist
    try {
      const allBooks = await fetchAllBooks();
      const found = allBooks.find((b) => String(b.id) === "999");
      if (!found) {
        console.error("❌ Confirmed: Book 999 does not exist in the books list either.");
      }
    } catch (e) {
      // ignore
    }
  }
}

// ------------------------------------------------
// 5. TODO: Fetch the authors and the members at the same time using Promise.all()
// ------------------------------------------------
async function fetchAuthorsAndMembers() {
  try {
    // TODO: Fetch authors and members at same time using Promise.all()
    const [authorsData, membersData] = await Promise.all([
      fetchJSON("/authors"),
      fetchJSON("/members"),
    ]);

    const authors = unwrap(authorsData, "authors");
    const members = unwrap(membersData, "members");

    console.log("✍️ All Authors (Promise.all):", authors);
    console.log("👥 All Members (Promise.all):", members);
    return { authors, members };
  } catch (error) {
    console.error("❌ Oops! Something went wrong while fetching authors and members:", error.message);
  }
}

// ------------------------------------------------
// BONUS: Fetch loans
// ------------------------------------------------
async function fetchLoans() {
  try {
    const data = await fetchJSON("/loans");
    const loans = unwrap(data, "loans");
    console.log("📋 All Loans:", loans);
    return loans;
  } catch (error) {
    console.error("❌ Oops! Could not fetch loans:", error.message);
  }
}

// ------------------------------------------------
// Run everything in order
// ------------------------------------------------
async function main() {
  await fetchAllBooks();
  await fetchSingleBook(4);
  await fetchInvalidBook();
  await fetchAuthorsAndMembers();
  await fetchLoans();
}

main();
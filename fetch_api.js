// ============================================
// Module 1 - JavaScript: Fetching Data from an API
// Library API - LifeChoices API
// File: fetch_api.js
// Run with: node fetch_api.js
// ============================================

// TODO: Store the API's base URL in a constant
const API_BASE_URL = "https://matthew-dean-brown.github.io/lifechoices_api/";

// Helper: GitHub Pages sometimes needs .json, sometimes not.
// This tries /books first, then /books.json if it 404s.
async function fetchJSON(path) {
  const url1 = `${API_BASE_URL}${path}`;
  let response = await fetch(url1);

  // If /books fails, try /books.json
  if (!response.ok && response.status === 404 && !path.endsWith(".json")) {
    const url2 = `${API_BASE_URL}${path}.json`;
    response = await fetch(url2);
    if (!response.ok) {
      throw new Error(`Request failed: ${response.status} ${response.statusText} for ${url2}`);
    }
    return await response.json();
  }

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${response.statusText} for ${url1}`);
  }

  return await response.json();
}

// Helper: API sometimes returns { books: [...] } or just [...]
function unwrap(data) {
  if (Array.isArray(data)) return data;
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
fetch(`${API_BASE_URL}/books`)
  .then((response) => {
    if (!response.ok) {
      // Try .json version if first one fails
      return fetch(`${API_BASE_URL}/books.json`);
    }
    return response;
  })
  .then((response) => {
    if (!response.ok) {
      throw new Error(`Failed to fetch books: ${response.status} ${response.statusText}`);
    }
    return response.json();
  })
  .then((data) => {
    const books = unwrap(data);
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
    const books = unwrap(data);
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
      // If API returns { books: [...] }, find it
      if (book && book.books) book = book.books[0];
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
    const response = await fetch(`${API_BASE_URL}/books/999`);
    // TODO: Check response.ok and throw an error if the request fails
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status} - Book not found!`);
    }
    const data = await response.json();
    console.log(data);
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

    const authors = unwrap(authorsData);
    const members = unwrap(membersData);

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
    const loans = unwrap(data);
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
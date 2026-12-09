// ============================================
// Module 1 - JavaScript: Fetching Data from an API
// Library API - LifeChoices API
// ============================================

// TODO: Store the API's base URL in a constant
const API_BASE_URL = "https://matthew-dean-brown.github.io/lifechoices_api/";

// ------------------------------------------------
// 1. TODO: Use fetch() with .then() to get all books and log them to the console
// ------------------------------------------------
fetch(`${API_BASE_URL}/books`)
  .then((response) => {
    // Check if request was successful
    if (!response.ok) {
      throw new Error(`Failed to fetch books: ${response.status} ${response.statusText}`);
    }
    return response.json();
  })
  .then((books) => {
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
    const response = await fetch(`${API_BASE_URL}/books`);

    // TODO: Check response.ok and throw an error if the request fails
    if (!response.ok) {
      throw new Error(`Failed to fetch books: ${response.status} ${response.statusText}`);
    }

    const books = await response.json();
    console.log("📚 All Books (using async/await):", books);
    return books;
  } catch (error) {
    // TODO: Wrap your requests in try...catch and log a friendly error message
    console.error("❌ Oops! Something went wrong while fetching books:", error.message);
  }
}

// Call the async function
fetchAllBooks();

// ------------------------------------------------
// 3. TODO: Fetch a single book by its id and log its title and year using a template literal
// ------------------------------------------------
async function fetchSingleBook(bookId) {
  try {
    const response = await fetch(`${API_BASE_URL}/books/${bookId}`);

    if (!response.ok) {
      throw new Error(`Book with id ${bookId} not found: ${response.status}`);
    }

    const book = await response.json();

    // The API might return an object OR an array with one book, handle both
    const singleBook = Array.isArray(book) ? book[0] : book;

    // Using a template literal as required
    // Adjust property names if your API uses different ones (e.g. published_year)
    console.log(`📖 Book ${singleBook.id}: "${singleBook.title}" was published in ${singleBook.year || singleBook.published_year || singleBook.publication_year}`);
    return singleBook;
  } catch (error) {
    console.error("❌ Oops! Could not fetch that single book:", error.message);
  }
}

// Example: get book with id 4 (from the PDF example /books/4)
fetchSingleBook(4);

// ------------------------------------------------
// 4. TODO: Check response.ok and throw an error if the request fails (test it with /books/999)
// ------------------------------------------------
async function fetchInvalidBook() {
  try {
    const response = await fetch(`${API_BASE_URL}/books/999`);

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status} - Book not found!`);
    }

    const data = await response.json();
    console.log(data);
  } catch (error) {
    console.error("❌ Friendly error - This book does not exist:", error.message);
  }
}

// Test the error handling
fetchInvalidBook();

// ------------------------------------------------
// 5. TODO: Fetch the authors and the members at the same time using Promise.all()
// ------------------------------------------------
async function fetchAuthorsAndMembers() {
  try {
    const [authorsResponse, membersResponse] = await Promise.all([
      fetch(`${API_BASE_URL}/authors`),
      fetch(`${API_BASE_URL}/members`),
    ]);

    // Check both responses
    if (!authorsResponse.ok) {
      throw new Error(`Failed to fetch authors: ${authorsResponse.status}`);
    }
    if (!membersResponse.ok) {
      throw new Error(`Failed to fetch members: ${membersResponse.status}`);
    }

    const authors = await authorsResponse.json();
    const members = await membersResponse.json();

    console.log("✍️ All Authors (Promise.all):", authors);
    console.log("👥 All Members (Promise.all):", members);

    return { authors, members };
  } catch (error) {
    console.error("❌ Oops! Something went wrong while fetching authors and members:", error.message);
  }
}

// Call it
fetchAuthorsAndMembers();

// ------------------------------------------------
// BONUS: Fetch loans too, so you can demo all 4 endpoints
// ------------------------------------------------
async function fetchLoans() {
  try {
    const response = await fetch(`${API_BASE_URL}/loans`);
    if (!response.ok) {
      throw new Error(`Failed to fetch loans: ${response.status}`);
    }
    const loans = await response.json();
    console.log("📋 All Loans:", loans);
  } catch (error) {
    console.error("❌ Oops! Could not fetch loans:", error.message);
  }
}

fetchLoans();
const readline = require("readline");
const fs = require("fs");
const path = require("path");

// storage for blog posts
const DB_FILE = path.join(__dirname, "posts.json");

// function to load blogs from file
function loadBlogs() {
  if (!fs.existsSync(DB_FILE)) return [];
  return JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
}

// function to save blogs to file
function saveBlogs(blogs) {
  fs.writeFileSync(DB_FILE, JSON.stringify(blogs, null, 2), "utf-8");
}

// helpers function to get user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

function generateId() {
  return Date.now().toString();
}

function formatDate(iso) {
  return new Date(iso).toLocaleString();
}

function printDivider() {
  console.log("\n" + "-".repeat(50) + "\n");
}

// Feature: create a new blog post
async function createBlog() {
  printDivider();
  console.log("Create a New Blog Post");

  const title = await ask("Title: ");
  const author = await ask("Author: ");
  const category = await ask("Category: ");
  const tags = await ask("Tags (comma-separated): ");

  console.log(
    `\n write your content below. Type "end" on a new line when done: \n`,
  );
  let content = "";
  while (true) {
    const line = await ask("");
    if (line.trim() === "end") break;
    content += line + "\n";
  }

  if (!title || !author || !content.trim()) {
    console.log(
      "Title, Author, and Content are required fields. Blog post not created.",
    );
    return;
  }

  const blogs = loadBlogs();
  const newBlog = {
    id: generateId(),
    title: title.trim(),
    author: author.trim(),
    category: category.trim(),
    tags: tags.split(",").map((tag) => tag.trim()),
    content: content.trim(),
    createdAt: new Date().toISOString(),
    Comments: [],
  };
  blogs.push(newBlog);
  saveBlogs(blogs);
  console.log(
    `Blog post "${newBlog.title}" created successfully! (ID: ${newBlog.id})`,
  );
}

// feature: list all blog posts
function listBlogs() {
  printDivider();
  console.log("List of Blog Posts");

  const blogs = loadBlogs();
  if (blogs.length === 0) {
    console.log("No blog posts found.");
    return;
  }

  blogs.forEach((b, i) => {
    console.log(`\n${i + 1}. ${b.id}  ${b.title}`);
    console.log(
      `   Author: ${b.author} | Category: ${b.category} | Tags: ${b.tags.length ? b.tags.join(", ") : "None"} `,
    );
    console.log(`   Created: ${formatDate(b.createdAt)}`);
  });
}

// feature: read a specific blog post
async function readBlog() {
  printDivider();
  console.log("Read a Blog Post");

  listBlogs();
  const id = await ask("\nEnter the ID of the blog post to read: ");

  const blogs = loadBlogs();
  const post = blogs.find((b) => b.id === id.trim());
  if (!post) {
    console.log("Blog post not found.");
    return;
  }
  printDivider();
  console.log(`Title: ${post.title}`);
  console.log(`Author: ${post.author}`);
  console.log(`Category: ${post.category}`);
  console.log(`Tags: ${post.tags.join(", ")}`);
  console.log(`Created: ${formatDate(post.createdAt)}`);
  console.log(`Content:\n${post.content}`);
  console.log("-".repeat(50));

  // comments
  if (post.Comments.length > 0) {
    console.log(`Comments (${post.Comments.length}):`);
    post.Comments.forEach((comment, i) => {
      console.log(
        `  ${i + 1}. ${comment.author} (${formatDate(comment.createdAt)}): ${comment.content}`,
      );
    });
  }

  // Add comment to a blog post
  const addComment = await ask("\nDo you want to add a comment? (yes/no): ");
  if (addComment.toLowerCase() === "yes") {
    const commentAuthor = await ask("Your Name: ");
    const commentContent = await ask("Your Comment: ");
    post.Comments.push({
      author: commentAuthor.trim(),
      content: commentContent.trim(),
      createdAt: new Date().toISOString(),
    });
    saveBlogs(blogs);
    console.log("Comment added successfully!");
  }
}

// edit a blog post
async function editBlog() {
  printDivider();
  console.log("Edit a Blog Post");
  listBlogs();
  const id = await ask("\nEnter the ID of the blog post to edit: ");
  const blogs = loadBlogs();
  const index = blogs.findIndex((b) => b.id === id.trim());

  if (index === -1) {
    console.log("Blog post not found.");
    return;
  }

  const post = blogs[index];
  console.log(`Editing Blog Post: ${post.title}`);

  const title = await ask(`Title (${post.title}): `);
  const author = await ask(`Author (${post.author}): `);
  const category = await ask(`Category (${post.category}): `);
  const tags = await ask(`Tags (comma-separated) (${post.tags.join(", ")}): `);

  console.log(
    `\n write your content below. Type "end" on a new line when done: \n`,
  );
  let Editcontent = await ask("Edit Content ? (yes/no): ");
  let content = post.content;
  if (Editcontent.toLowerCase() === "yes") {
    content = "";
    while (true) {
      const line = await ask("");
      if (line.trim() === "end") break;
      content += line + "\n";
    }
    content = content.trim();
  }

  blogs[index] = {
    ...post,
    title: title.trim() || post.title,
    author: author.trim() || post.author,
    category: category.trim() || post.category,
    tags: tags.trim()
      ? tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean)
      : post.tags,
    content: content || post.content,
    updatedAt: new Date().toISOString(),
  };

  saveBlogs(blogs);
  console.log(`Blog post "${blogs[index].title}" updated successfully!`);
}

// delete a blog post

async function deleteBlog() {
  printDivider();
  console.log(" Delete blog post\n");

  listBlogs();
  const id = await ask("Enter blog ID to delete: ");
  const blogs = loadBlogs();
  const index = blogs.findIndex((b) => b.id === id.trim());

  if (index === -1) {
    console.log("post not found");
    return;
  }

  const confirm = await ask(
    `Are you sure you want to delete "${blogs[index].title}"? (yes/no): `,
  );
  if (confirm.toLowerCase() !== "yes") {
    console.log("\n↩️  Deletion cancelled.");
    return;
  }

  const deletedTitle = blogs.splice(index, 1);
  saveBlogs(blogs);
  console.log(`Blog post "${deletedTitle[0].title}" deleted successfully!`);
}

// feature: search blog posts
async function searchBlogs() {
  printDivider();
  console.log("Search Blog Posts");

  const query = await ask(
    "Enter search term (title, author, category, tags): ",
  );
  const q = query.trim().toLowerCase();

  if (!q) {
    console.log("Search term cannot be empty.");
    return;
  }

  const blogs = loadBlogs();
  const results = blogs.filter(
    (b) =>
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q) ||
      b.tags.some((tag) => tag.toLowerCase().includes(q)) ||
      b.content.toLowerCase().includes(q),
  );

  if (results.length === 0) {
    console.log(`No matching blog posts found for "${query}".`);
    return;
  }

  console.log(`Found ${results.length} matching blog post(s):`);
  results.forEach((b, i) => {
    console.log(`\n${i + 1}. ${b.id}  ${b.title}`);
    console.log(
      `   Author: ${b.author} | Category: ${b.category} | Tags: ${b.tags.length ? b.tags.join(", ") : "None"} | Created: ${formatDate(b.createdAt)}`,
    );
  });
}

// feature: Main menu
function showMenu() {
  printDivider();
  console.log("Blog Management System");
  console.log("1. Create a new blog post");
  console.log("2. List all blog posts");
  console.log("3. Read a blog post");
  console.log("4. Edit a blog post");
  console.log("5. Delete a blog post");
  console.log("6. Search blog posts");
  console.log("7. Exit");
}

async function main() {
  console.log("Welcome to the Blog Management System!");
  while (true) {
    showMenu();

    const choice = await ask("\nEnter your choice (1-7): ");
    switch (choice.trim()) {
      case "1":
        await createBlog();
        break;
      case "2":
        listBlogs();
        break;
      case "3":
        await readBlog();
        break;
      case "4":
        await editBlog();
        break;
      case "5":
        await deleteBlog();
        break;
      case "6":
        await searchBlogs();
        break;
      case "7":
        console.log("Goodbye!");
        rl.close();
        process.exit(0);
      default:
        console.log("Invalid choice. Please enter a number between 1 and 7.");
    }
  }
}

main();

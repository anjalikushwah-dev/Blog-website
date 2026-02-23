let toggleBtn = document.getElementById("toggleBtn");
let addBox = document.getElementById("addBlogBox");
let blogSection = document.getElementById("blogSection");

toggleBtn.onclick = () => {
  addBox.style.display = addBox.style.display === "none" ? "block" : "none";
};

/* =====================
   LocalStorage Helpers
===================== */
function getBlogs(){
  return JSON.parse(localStorage.getItem("blogs")) || [];
}

function saveBlogs(blogs){
  localStorage.setItem("blogs", JSON.stringify(blogs));
}

/* =====================
   Add Blog
===================== */
function addBlog(){
  let title = blogTitle.value;
  let cat = blogCategory.value;
  let content = blogContent.value;
  let imageInput = document.getElementById("blogImage");

  if(!title || !cat || !content){
    alert("Fill all fields");
    return;
  }

  let time = Date.now();
  let imageURL = "";

  if(imageInput.files.length > 0){
    let file = imageInput.files[0];
    let reader = new FileReader();
    reader.onload = function(e){
      imageURL = e.target.result;
      createBlogObject(title, cat, content, time, imageURL);
    }
    reader.readAsDataURL(file);
  }else{
    createBlogObject(title, cat, content, time, imageURL);
  }
}

function createBlogObject(title, cat, content, time, imageURL){
  let blogs = getBlogs();

  let blog = {
    id: Date.now(),
    title,
    cat,
    content,
    time,
    imageURL,
    likes:0,
    comments:[],
    lastRead:null
  };

  blogs.unshift(blog);
  saveBlogs(blogs);
  renderBlogs();

  blogTitle.value="";
  blogCategory.value="";
  blogContent.value="";
  blogImage.value="";
}

/* =====================
   Render Blogs
===================== */
function renderBlogs(){
  blogSection.innerHTML = "";
  let blogs = getBlogs();

  blogs.forEach(blog=>{
    let div = document.createElement("div");
    div.className = "blog-card";

    div.innerHTML = `
      ${blog.imageURL ? `<img src="${blog.imageURL}">` : ``}

      <h3>${blog.title}</h3>
      <p>${blog.content}</p>

      <p class="meta time-text" data-time="${blog.time}"></p>
      <p class="meta read-text">
        Last read: ${blog.lastRead ? formatTime(blog.lastRead) : "Not read"}
      </p>

      <div class="actions">
        <button onclick="readPost(${blog.id})">📖 Read</button>
        <button onclick="likePost(${blog.id})">❤️ <span>${blog.likes}</span></button>
        <button onclick="deletePost(${blog.id})">🗑 Delete</button>
      </div>

      <div class="comment-box">
        <input id="cmt-${blog.id}" placeholder="Write a comment...">
        <button onclick="addComment(${blog.id})">💬 Comment</button>
        <div class="comment-list">
          ${blog.comments.map(c=>`<div class="comment-item">💬 ${c}</div>`).join("")}
        </div>
      </div>
    `;

    blogSection.appendChild(div);
  });

  updateTimes();
}

/* =====================
   Time System
===================== */
function formatTime(time){
  let now = Date.now();
  let diff = Math.floor((now - time)/1000);

  if(diff < 60) return "Just now";
  if(diff < 3600) return Math.floor(diff/60)+" min ago";
  if(diff < 86400) return Math.floor(diff/3600)+" hour ago";
  if(diff < 172800) return "Yesterday";
  return Math.floor(diff/86400)+" days ago";
}

function updateTimes(){
  document.querySelectorAll(".time-text").forEach(el=>{
    let t = el.getAttribute("data-time");
    el.innerText = "🕒 " + formatTime(t);
  });
}
setInterval(updateTimes,30000);

/* =====================
   Like
===================== */
function likePost(id){
  let blogs = getBlogs();
  let blog = blogs.find(b=>b.id===id);
  blog.likes++;
  saveBlogs(blogs);
  renderBlogs();
}

/* =====================
   Read
===================== */
function readPost(id){
  let blogs = getBlogs();
  let blog = blogs.find(b=>b.id===id);
  blog.lastRead = Date.now();
  saveBlogs(blogs);
  renderBlogs();
}

/* =====================
   Delete
===================== */
function deletePost(id){
  if(confirm("Delete this post permanently?")){
    let blogs = getBlogs().filter(b=>b.id!==id);
    saveBlogs(blogs);
    renderBlogs();
  }
}

/* =====================
   Comments
===================== */
function addComment(id){
  let input = document.getElementById(`cmt-${id}`);
  if(!input.value) return;

  let blogs = getBlogs();
  let blog = blogs.find(b=>b.id===id);
  blog.comments.push(input.value);
  saveBlogs(blogs);
  renderBlogs();
}

/* =====================
   Load on Start
===================== */
renderBlogs();

const container = document.querySelector('#postsContainer');
const loader = document.querySelector('#loader');
const logContainer = document.querySelector('#consoleLogs');

let allPosts = [];


const form = document.createElement('form');
form.innerHTML = `
    <input type="text" id="titleInput" placeholder="Название" required>
    <textarea id="bodyInput" placeholder="Текст поста" required></textarea>
    <button type="submit">Опубликовать</button>
`;
container.before(form);

const searchInput = document.createElement('input');
searchInput.placeholder = "Поиск по заголовку...";
searchInput.style.margin = "10px 0";
form.after(searchInput);


function customLog(message, isError = false) {
    const time = new Date().toLocaleTimeString();
    const color = isError ? 'red' : 'green';
    logContainer.innerHTML += `<div style="color: ${color};">[${time}] ${message}</div>`;
    logContainer.scrollTop = logContainer.scrollHeight; 
}

function renderPosts(posts){
    container.innerHTML = '';

    posts.forEach(post => {
        const div = document.createElement('div');
        div.className = 'post-item';
        div.style.border = "1px solid #ccc";
        div.style.padding = "15px";
        div.style.marginBottom = "10px";
        div.style.borderRadius = "8px";

        div.innerHTML = `
            <div class="post-meta">
                USER ID: ${post.userId} | POST ID: ${post.id}
            </div>
            <h4>${post.title}</h4>
            <p>${post.body}</p>

            <button class="commentsBtn">Показать комментарии</button>
            <button class="deleteBtn" style="background:red;color:white;">
                Удалить
            </button>

            <div class="comments"></div>
        `;

        div.querySelector('.commentsBtn').addEventListener('click', () => {
            showComments(post.id, div);
        });

        div.querySelector('.deleteBtn').addEventListener('click', () => {
            deletePost(post.id, div);
        });

        container.appendChild(div);
    });
}

async function getPosts(btn) {
    container.innerHTML = '';
    loader.style.display = 'block';
    btn.disabled = true;
    customLog('Начинаю загрузку постов...');

    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/posts');
        if (!response.ok) {
            throw new Error(`Ошибка загрузки: ${response.status}`);
        }

        const posts = await response.json();

        const randomCount = Math.floor(Math.random() * 10) + 10;
        allPosts = posts.slice(0, randomCount);

        customLog(`Загружено ${allPosts.length} постов.`);
        renderPosts(allPosts);

    } catch (error) {
        customLog(` Произошла ошибка при загрузке данных`, true);
        container.innerHTML = `
            <div style="color:red;">
                 Произошла ошибка при загрузке данных
            </div>`;
    } finally {
        loader.style.display = 'none';
        btn.disabled = false;
    }
}


async function showComments(postId, postElement){
    const commentsContainer = postElement.querySelector('.comments');
    commentsContainer.innerHTML = "Загрузка комментариев...";

    try{
        const response = await fetch(
            `https://jsonplaceholder.typicode.com/comments?postId=${postId}`
        );

        if(!response.ok) throw new Error();

        const comments = await response.json();

        commentsContainer.innerHTML = comments.map(c => `
            <div style="border-top:1px solid #ccc; padding:5px;">
                <strong>${c.email}</strong>
                <p>${c.body}</p>
            </div>
        `).join('');

    } catch{
        commentsContainer.innerHTML = "Ошибка загрузки комментариев";
    }
}

async function deletePost(postId, postElement){
    if(!confirm("Удалить пост?")) return;

    try{
        const response = await fetch(
            `https://jsonplaceholder.typicode.com/posts/${postId}`,
            { method: 'DELETE' }
        );

        if(!response.ok) throw new Error();

        postElement.remove();
        customLog(`Пост ${postId} удален`);

    } catch{
        alert("Ошибка удаления");
    }
}

form.addEventListener('submit', async function(e){
    e.preventDefault();

    const title = document.getElementById('titleInput').value;
    const body = document.getElementById('bodyInput').value;

    try{
        const response = await fetch('https://jsonplaceholder.typicode.com/posts',{
            method: 'POST',
            body: JSON.stringify({
                title,
                body,
                userId: 1
            }),
            headers: {'Content-type': 'application/json; charset=UTF-8'},
        });

        if(!response.ok) throw new Error();

        const result = await response.json();

        alert(`Пост успешно создан! ID: ${result.id}`);
        customLog(`Создан пост ${result.id}`);
        form.reset();

    } catch{
        alert("Ошибка создания поста");
    }
});


searchInput.addEventListener('input', function(){
    const value = this.value.toLowerCase();

    const filtered = allPosts.filter(post =>
        post.title.toLowerCase().includes(value)
    );

    renderPosts(filtered);
});

async function createPost(btn) {
    const originalText = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Отправка...";
    customLog("Отправка данных (POST) на сервер...");

    try{
        const response = await fetch('https://jsonplaceholder.typicode.com/posts',{
            method: 'POST',
            body: JSON.stringify({
                title: 'Новый учебный пост',
                body: 'Содержимое нового поста',
                userId: 99
            }),
            headers: {'Content-type': 'application/json; charset=UTF-8'},
        });

        if (!response.ok) throw new Error("Не удалось отправить данные");

        const result = await response.json();
        
        customLog(`Пост создан: ${result.id}`);
        alert(`Пост успешно создан с ID: ${result.id}`);

    } catch (error) {
        customLog(`Ошибка: ${error.message}`, true);
        alert(`Ошибка при создании поста: ${error.message}`);
    } finally {
        btn.disabled = false;
        btn.textContent = originalText;
    }
}


function clearAll(){
    container.innerHTML = '';
    logContainer.innerHTML = '>Система очищена...<br>';
    customLog('Готов к новому тесту!');
}
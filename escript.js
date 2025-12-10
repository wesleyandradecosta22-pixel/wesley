<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<title>Sistema de Estoque</title>
<style>
    body { font-family: Arial; margin: 0; background: #f2f2f2; }
    .login-box, .register-box, .main-box {
        width: 350px; margin: 80px auto; padding: 20px;
        background: white; border-radius: 10px; box-shadow: 0 0 10px #0003;
    }
    h2 { text-align: center; margin-bottom: 20px; }
    input, button, select {
        width: 100%; padding: 10px; margin: 8px 0;
        border: 1px solid #ccc; border-radius: 5px;
    }
    button { background: #007bff; color: white; cursor: pointer; }
    button:hover { background: #0056c0; }

    .tabs { display: flex; background: white; }
    .tab {
        flex: 1; padding: 10px; text-align: center; cursor: pointer;
        background: #eee; border-bottom: 3px solid #ccc;
    }
    .tab.active { background: white; border-bottom: 3px solid #007bff; }
    .content { display: none; padding: 15px; }
    .content.active { display: block; }

    table {
        width: 100%; border-collapse: collapse; margin-top: 10px;
    }
    th, td { padding: 8px; border: 1px solid #ccc; text-align: center; }
</style>
</head>
<body>

<div id="login" class="login-box">
    <h2>Login</h2>
    <input id="loginUser" placeholder="Usuário">
    <input id="loginPass" placeholder="Senha" type="password">
    <button onclick="login()">Entrar</button>
    <button onclick="showRegister()">Cadastrar</button>
</div>

<div id="register" class="register-box" style="display:none;">
    <h2>Cadastrar Usuário</h2>
    <input id="regUser" placeholder="Usuário">
    <input id="regPass" placeholder="Senha" type="password">
    <input id="regPass2" placeholder="Confirmar Senha" type="password">
    <button onclick="register()">Salvar</button>
    <button onclick="showLogin()">Voltar</button>
</div>

<div id="main" class="main-box" style="display:none; width: 900px;">
    <h2 id="userLabel"></h2>
    <button onclick="logout()">Logout</button>

    <div class="tabs">
        <div class="tab active" onclick="openTab(0)">Estoque</div>
        <div class="tab" id="tabUsers" onclick="openTab(1)" style="display:none;">Usuários</div>
    </div>

    <div id="content0" class="content active">
        <h3>Estoque</h3>

        <input id="prodName" placeholder="Nome do produto">
        <input id="prodQty" placeholder="Quantidade" type="number">

        <button onclick="addProduct()">Adicionar Produto</button>
        <button onclick="addStock()">Entrada</button>
        <button onclick="removeStock()">Saída</button>
        <button onclick="deleteProduct()">Remover Produto</button>

        <table>
            <thead>
                <tr><th>ID</th><th>Nome</th><th>Qtd</th></tr>
            </thead>
            <tbody id="prodTable"></tbody>
        </table>
    </div>

    <div id="content1" class="content">
        <h3>Usuários</h3>

        <input id="newUser" placeholder="Usuário">
        <input id="newPass" placeholder="Senha">

        <button onclick="createUser()">Criar Usuário</button>

        <table>
            <thead>
                <tr><th>Usuário</th><th>Senha</th></tr>
            </thead>
            <tbody id="userTable"></tbody>
        </table>
    </div>
</div>

<script>
/* ========= BANCO LOCAL ========= */
let users = JSON.parse(localStorage.getItem("users") || "{}");
let products = JSON.parse(localStorage.getItem("products") || "[]");
let loggedUser = null;

/* cria admin padrão */
if (!users["admin"]) {
    users["admin"] = "1234";
    saveUsers();
}

function saveUsers() { localStorage.setItem("users", JSON.stringify(users)); }
function saveProducts() { localStorage.setItem("products", JSON.stringify(products)); }

/* ========= LOGIN ========= */
function login() {
    let u = loginUser.value.trim();
    let p = loginPass.value.trim();

    if (!users[u] || users[u] !== p) {
        alert("Credenciais inválidas.");
        return;
    }
    loggedUser = u;
    openMain();
}

function showRegister() {
    login.style.display = "none";
    register.style.display = "block";
}

function showLogin() {
    register.style.display = "none";
    login.style.display = "block";
}

function register() {
    let u = regUser.value.trim();
    let p = regPass.value.trim();
    let p2 = regPass2.value.trim();

    if (!u || !p) return alert("Preencha tudo.");
    if (p !== p2) return alert("Senhas não conferem.");
    if (users[u]) return alert("Usuário já existe.");

    users[u] = p;
    saveUsers();
    alert("Usuário registrado!");
    showLogin();
}

/* ========= TELA PRINCIPAL ========= */
function openMain() {
    login.style.display = "none";
    register.style.display = "none";
    main.style.display = "block";

    userLabel.innerText = "Logado como: " + loggedUser;

    if (loggedUser === "admin") tabUsers.style.display = "block";

    loadProducts();
    loadUsers();
}

function logout() {
    loggedUser = null;
    main.style.display = "none";
    login.style.display = "block";
}

/* ========= TABS ========= */
function openTab(n) {
    document.querySelectorAll(".tab").forEach((t, i) => {
        t.classList.toggle("active", i === n);
    });
    document.querySelectorAll(".content").forEach((c, i) => {
        c.classList.toggle("active", i === n);
    });
}

/* ========= ESTOQUE ========= */
function loadProducts() {
    prodTable.innerHTML = "";
    products.forEach((p, i) => {
        prodTable.innerHTML += `
            <tr onclick="selectProduct(${i})">
                <td>${i+1}</td><td>${p.name}</td><td>${p.qty}</td>
            </tr>
        `;
    });
}

let selectedIndex = -1;

function selectProduct(i) {
    selectedIndex = i;
}

function addProduct() {
    let name = prodName.value.trim();
    let qty = parseInt(prodQty.value);

    if (!name || isNaN(qty) || qty < 0) return alert("Dados inválidos.");

    products.push({ name, qty });
    saveProducts();
    loadProducts();

    prodName.value = "";
    prodQty.value = "";
}

function addStock() {
    if (selectedIndex < 0) return alert("Selecione um produto.");
    let q = parseInt(prodQty.value);
    if (isNaN(q) || q <= 0) return alert("Quantidade inválida.");
    products[selectedIndex].qty += q;
    saveProducts();
    loadProducts();
}

function removeStock() {
    if (selectedIndex < 0) return alert("Selecione um produto.");
    let q = parseInt(prodQty.value);
    if (isNaN(q) || q <= 0) return alert("Quantidade inválida.");
    if (products[selectedIndex].qty < q) return alert("Estoque insuficiente.");
    products[selectedIndex].qty -= q;
    saveProducts();
    loadProducts();
}

function deleteProduct() {
    if (selectedIndex < 0) return alert("Selecione um produto.");
    products.splice(selectedIndex, 1);
    saveProducts();
    loadProducts();
    selectedIndex = -1;
}

/* ========= USUÁRIOS ========= */
function loadUsers() {
    userTable.innerHTML = "";
    for (let u in users) {
        userTable.innerHTML += `<tr><td>${u}</td><td>${users[u]}</td></tr>`;
    }
}

function createUser() {
    let u = newUser.value.trim();
    let p = newPass.value.trim();

    if (!u || !p) return alert("Preencha usuário e senha.");
    if (users[u]) return alert("Usuário já existe.");

    users[u] = p;
    saveUsers();
    loadUsers();

    newUser.value = "";
    newPass.value = "";
}
</script>

</body>
</html>

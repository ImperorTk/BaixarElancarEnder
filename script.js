// 🔹 CONFIGURAÇÃO DO FIREBASE (troque pelas suas credenciais)
const firebaseConfig = {
    apiKey: "SUA_API_KEY",
    authDomain: "SEU_PROJETO.firebaseapp.com",
    databaseURL: "https://SEU_PROJETO.firebaseio.com",
    projectId: "SEU_PROJETO",
    storageBucket: "SEU_PROJETO.appspot.com",
    messagingSenderId: "SEU_ID",
    appId: "SEU_APP_ID"
};

firebase.initializeApp(firebaseConfig);

const storage = firebase.storage();
const database = firebase.database();

const form = document.getElementById("uploadForm");
const upload = document.getElementById("upload");
const linkList = document.getElementById("linkList");
const searchBox = document.getElementById("searchBox");

let arquivos = [];

form.addEventListener("submit", function(e) {
    e.preventDefault();

    const file = upload.files[0];
    if (!file) {
        alert("Selecione um arquivo!");
        return;
    }

    const storageRef = storage.ref().child(file.name);
    const uploadTask = storageRef.put(file);

    uploadTask.on('state_changed', 
        null,
        (error) => console.error(error),
        () => {
            uploadTask.snapshot.ref.getDownloadURL().then((url) => {
                database.ref("arquivos/" + file.name).set({
                    name: file.name,
                    url: url
                });
                upload.value = "";
            });
        }
    );
});

searchBox.addEventListener("input", atualizarLista);

database.ref("arquivos").on("value", (snapshot) => {
    arquivos = [];
    snapshot.forEach((child) => {
        arquivos.push(child.val());
    });
    atualizarLista();
});

function atualizarLista() {
    const filtro = searchBox.value.toLowerCase();
    linkList.innerHTML = "";

    arquivos.forEach(arquivo => {
        if (arquivo.name.toLowerCase().includes(filtro)) {
            const li = document.createElement("li");

            const a = document.createElement("a");
            a.href = arquivo.url;
            a.target = "_blank";
            a.textContent = `Baixar ${arquivo.name}`;

            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Deletar";
            deleteBtn.className = "delete-btn";
            deleteBtn.onclick = () => deletarArquivo(arquivo.name);

            li.appendChild(a);
            li.appendChild(deleteBtn);
            linkList.appendChild(li);
        }
    });
}

function deletarArquivo(nomeArquivo) {
    storage.ref().child(nomeArquivo).delete()
    .then(() => {
        database.ref("arquivos/" + nomeArquivo).remove();
    })
    .catch(error => console.error(error));
}

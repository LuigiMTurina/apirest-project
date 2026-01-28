// Importação das bibliotecas necessárias
const express = require('express');
const cors = require('cors');
const mysql = require('mysql');

// Criação do servidor Express
const app = express();

// Definição da porta do servidor
const port = 2000;

// Configuração do Express
app.use(express.json());

// Configuração do CORS
app.use(cors());

//
//

// Configurando a conexão com o MySQL
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', // ATENÇÃO: Verifique se esta é sua senha correta
    database: 'minha_loja',
    port: 3306
});

// Conectar ao banco de dados
connection.connect(error => {
    if (error) {
        console.error('Erro ao conectar:', error.stack);
        return;
    }
    console.log('Conectado com o ID ' + connection.threadId);
});

//
//

// Rota para listar todos os produtos
app.get("/produtos", (req, res) => {
    // Ferramenta de depuração
    console.log("GET /produtos");

    // Consulta SQL para buscar todos os produtos
    const sql = "SELECT * FROM Produtos"; // Nome da tabela 'Produtos'

    // Enviando a consulta ao banco de dados
    connection.query(sql, (error, results) => {
        // Verificação de Erro
        if (error) {
         console.error('Erro ao buscar produtos:', error);
         res.status(500).json({ message: "Erro interno do servidor." });
            return;
        } 
    // 'results' é um array com os dados vindos da tabela 'Produtos'
    res.json(results);
    });
});

// Rota para obter um produtor por ID (O frontend não usa, mas é bom ter)
app.get("/produtos/:id", (req, res) => {
    // Obtém o ID do produto
    const id = parseInt(req.params.id);
    const sql = "SELECT * FROM Produtos WHERE id = ?";
    // Realiza a consulta SQL
    connection.query(sql, [id], (error, results) => {
        if (error) {
            console.error("Erro ao buscar produtos:", error);
            res.status(500).json({ message: "Erro interno do servidor." });
            return;
        }

        if (results.length > 0) {
            res.json(results[0]); 
        } else {
            res.status(404).json({ message: "Produto não encontrado" });
        }
    });
});

// Rota para adicionar um novo produto
app.post("/produtos", (req, res) => {
    // Ferramenta de depuração
    console.log("POST /produtos");
    // Obtém os dados do produto (ex: { nome: '...', valor: '...' })
    const newproduto = req.body; 
    const sql = "INSERT INTO Produtos SET ?";
    // Realiza a operação SQL
    connection.query(sql, newproduto, (error, results) => {
        if (error) {
            console.error("Erro ao adicionar produto:", error);
            res.status(500).json({ message: "Erro interno do servidor." });
            return;
        }
        
        const produtoCriado = { id: results.insertId, ...newproduto };
        
        // Retorna o novo produto
        res.status(201).json(produtoCriado);
    })
});

// Rota para atualizar um produto
app.put("/produtos/:id", (req, res) => {
    console.log("PUT");
    // Obtém o ID do produto
    const id = parseInt(req.params.id);
    // Obtém os dados do produto
    const updatedproduto = req.body;
    // Procura o produto no array
    const sql = "UPDATE Produtos SET ? WHERE id = ?";
    // Realiza a operação SQL
    connection.query(sql, [updatedproduto, id], (error, results) => {
        if (error) {
            console.error("Erro ao atualizar produto:", error);
            res.status(500).json({ message: "Erro interno do servidor." });
            return;
        }
        // Verifica se o produto existe
        if (results.affectedRows > 0) {
            // Sucesso! Produto foi encontrado e atualizado
            res.json({ id: id, ...updatedproduto });
        } else {
            // Nenhuma linha afetada = Produto não encontrado
            res.status(404).json({ message: "Produto não encontrado" });
        }
    });
});

// Rota para remover um produto
app.delete("/produtos/:id", (req, res) => {
    console.log("DELETE");
    // Obtém o ID do produto
    const id = parseInt(req.params.id);
    // Consulta SQL para deletar
    const sql = "DELETE FROM Produtos WHERE id = ?";
    // Realiza a operação SQL
    connection.query(sql, [id], (error, results) => {
        if (error) {
            console.error("Erro ao deletar produto:", error);
            res.status(500).json({ message: "Erro interno do servidor." });
            return;
        }

        // Verifica se o produto existe
        if (results.affectedRows > 0) {
            // Sucesso! Produto foi encontrado e deletado
            res.json({ message: "Produto deletado com sucesso" });
        } else {
            // Nenhuma linha afetada = Produto não encontrado
            res.status(44).json({ message: "Produto não encontrado" });
        }
    });
});

// Inicia o servidor
app.listen(port, () => {
    console.log(`Servidor iniciado na porta ${port}`);
});
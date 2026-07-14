require("dotenv").config();

const app = require("./Server");

console.log("PORTA:", process.env.PORT_SERVER);
console.log("listen:", typeof app.listen);

const PORTA = process.env.PORT_SERVER;

app.listen(PORTA, () => {
    console.log(`Servidor rodando na porta ${PORTA}`);
});
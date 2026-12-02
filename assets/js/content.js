/* Conteúdo do curso. Cada aula:
   id (fixo, usado para salvar progresso), modulo, titulo, encontros (referência aos slides do curso),
   min (tempo estimado), objetivos[], html, resumo[], ex[] (exercícios).
   Exercício SQL: {q, sol, hint, check?}  -> check = consulta usada para comparar o estado do banco (DDL/DML).
   Exercício quiz: {quiz:true, q, opts[], ans, why} */

const ER_GADO = `<figure class="er" aria-label="Diagrama: fornecedor 1 para N lote; lote 1 para 1 GTA">
<div class="ent"><b>fornecedor</b><i class="pk">id</i><i>nome</i><i>cidade</i><i>uf</i></div>
<div class="rel"><span>1</span><em>vende</em><span>N</span></div>
<div class="ent"><b>lote</b><i class="pk">id</i><i class="fk">id_fornecedor</i><i>data_compra</i><i>categoria</i><i>cabecas</i><i>peso_medio_kg</i><i>preco_arroba</i></div>
<div class="rel"><span>1</span><em>tem</em><span>1</span></div>
<div class="ent"><b>gta</b><i class="pk">id</i><i class="fk">id_lote</i><i>numero</i><i>emissao</i></div>
<figcaption>Base de gado. <span class="pk">id</span> = chave primária · <span class="fk">id_…</span> = chave estrangeira</figcaption>
</figure>`;

const ER_BIBLIO = `<figure class="er" aria-label="Diagrama da biblioteca">
<div class="ent"><b>categoria</b><i class="pk">id</i><i>nome</i></div>
<div class="rel"><span>1</span><em>classifica</em><span>N</span></div>
<div class="ent"><b>livro</b><i class="pk">id</i><i>titulo</i><i>isbn</i><i>ano</i><i class="fk">id_categoria</i><i class="fk">id_editora</i></div>
<div class="rel"><span>N</span><em>escrito por</em><span>N</span></div>
<div class="ent"><b>livro_autor</b><i class="pk fk">id_livro</i><i class="pk fk">id_autor</i></div>
<div class="rel"><span>N</span><em></em><span>1</span></div>
<div class="ent"><b>autor</b><i class="pk">id</i><i>nome</i><i>nacionalidade</i></div>
<figcaption>Base da biblioteca (também tem <code>editora</code> 1:N livro e <code>exemplar</code> N:1 livro).</figcaption>
</figure>`;

window.MODULOS = [
  {id:"m1", nome:"Fundamentos", desc:"O que é dado, banco de dados e SGBD."},
  {id:"m2", nome:"Modelagem", desc:"Desenhar o banco antes de construir."},
  {id:"m3", nome:"Construir o banco", desc:"Ambiente, criar tabelas e mexer nos dados."},
  {id:"m4", nome:"Consultar", desc:"SELECT, filtros, funções e resumos."},
  {id:"m5", nome:"Cruzar tabelas", desc:"JOINs, subconsultas e views."},
  {id:"m6", nome:"Mundo real", desc:"Permissões e SQL Server."},
  {id:"m7", nome:"Power BI", desc:"Do banco ao dashboard."},
  {id:"m8", nome:"Projeto final", desc:"Juntar tudo num projeto seu."}
];

window.AULAS = [
/* ============================== M1 ============================== */
{id:"dados", modulo:"m1", titulo:"Dado, informação e conhecimento", encontros:"Encontros 1 e 2", min:20,
objetivos:["Diferenciar dado, informação e conhecimento","Entender onde os dados dos apps ficam guardados","Converter unidades (KB, MB, GB)"],
html:`
<p>Seu perfil no Instagram, seus pedidos no iFood e o que você assistiu na Netflix não ficam no seu celular. Ficam guardados num <b>banco de dados</b>, num servidor da empresa. Este curso ensina como esses bancos são desenhados, construídos e consultados.</p>
<h3>Dado → informação → conhecimento</h3>
<div class="steps">
<div><b>Dado</b><p>Fato bruto, sem contexto: <code>540</code>, <code>Barretos</code>, <code>2026-09-02</code>.</p></div>
<div><b>Informação</b><p>Dados organizados com sentido: "o lote comprado em Barretos no dia 2/9 tinha peso médio de 540 kg".</p></div>
<div><b>Conhecimento</b><p>A conclusão de analisar informações: "os lotes de Barretos chegam mais pesados que os de Goiás".</p></div>
</div>
<p>Dados são considerados um <b>ativo</b> das empresas: algo que tem valor, como uma máquina ou um imóvel. Quem organiza bem os dados toma decisões melhores e mais rápidas. É disso que se trata a "transformação digital".</p>
<h3>Como um app conversa com o banco</h3>
<p>Quase todo sistema funciona no modelo <b>cliente–servidor</b>:</p>
<ol>
<li><b>Solicitação</b>: você (o cliente, no celular ou computador) pede algo, como "meus pedidos".</li>
<li><b>Processamento</b>: o pedido chega ao servidor por uma <b>API</b>, que consulta, cria, altera ou apaga dados no banco.</li>
<li><b>Resposta</b>: o servidor devolve os dados e o app desenha na tela.</li>
</ol>
<h3>Tamanho dos dados</h3>
<p>Guardar dado custa dinheiro (espaço), deixa consultas mais lentas e pesa na rede. Por isso, um banco bem planejado guarda só o necessário. As unidades:</p>
<div class="tbl"><table><tr><th>Unidade</th><th>Equivale a</th><th>Ideia de tamanho</th></tr>
<tr><td>Bit</td><td>0 ou 1</td><td>a menor unidade</td></tr>
<tr><td>Byte</td><td>8 bits</td><td>uma letra</td></tr>
<tr><td>KB</td><td>1.024 bytes</td><td>um e-mail de texto</td></tr>
<tr><td>MB</td><td>1.024 KB</td><td>uma foto ou uma música MP3</td></tr>
<tr><td>GB</td><td>1.024 MB</td><td>um filme</td></tr>
<tr><td>TB</td><td>1.024 GB</td><td>um HD inteiro</td></tr></table></div>
<p>Para <b>descer</b> a escada (GB → MB), multiplique por 1.024. Para <b>subir</b> (KB → MB), divida por 1.024. Exemplo: 2 GB = 2 × 1.024 = 2.048 MB.</p>
<h3>Seu primeiro comando</h3>
<p>Este site tem um banco de verdade rodando no seu navegador. Clique em <b>Experimentar</b> para ver uma tabela de fornecedores de gado:</p>
<pre class="sql">SELECT * FROM fornecedor;</pre>
<p>Não se preocupe em entender o comando agora. Na próxima aula ele vai fazer todo sentido.</p>
`,
resumo:["Dado é o fato bruto; informação é o dado com sentido; conhecimento é a conclusão.","Apps guardam dados em bancos no servidor e conversam com eles por APIs.","1 GB = 1.024 MB; 1 MB = 1.024 KB."],
ex:[
 {quiz:true,q:"\"540\" sozinho, sem dizer do que se trata, é:",opts:["Um dado","Uma informação","Um conhecimento"],ans:0,why:"Sem contexto, é um fato bruto: um dado."},
 {quiz:true,q:"Quantos MB tem um arquivo de 3 GB?",opts:["3.000 MB","3.072 MB","307 MB"],ans:1,why:"3 × 1.024 = 3.072."},
 {quiz:true,q:"Quando você abre o app do banco e vê seu saldo, onde esse saldo está guardado?",opts:["No seu celular","Num banco de dados no servidor da empresa","Na operadora de telefonia"],ans:1,why:"O app só pede e exibe; o dado mora no servidor."}
]},

{id:"sgbd", modulo:"m1", titulo:"Bancos de dados e SGBDs", encontros:"Encontros 2 e 3", min:20,
objetivos:["Saber o que é um SGBD e citar os principais","Conhecer a história: do fichário ao relacional e ao NoSQL","Entender por que o modelo relacional domina as empresas"],
html:`
<p>Um <b>banco de dados</b> é um conjunto organizado de dados. O <b>SGBD</b> (Sistema Gerenciador de Banco de Dados) é o <i>programa</i> que cuida dele: guarda, protege, controla quem acessa e responde às consultas.</p>
<div class="tbl"><table><tr><th>SGBD</th><th>De quem</th><th>Onde aparece</th></tr>
<tr><td>MySQL</td><td>Oracle (gratuito)</td><td>sites, sistemas web; usado no curso</td></tr>
<tr><td>SQL Server</td><td>Microsoft</td><td>empresas, integra muito bem com Power BI e Excel</td></tr>
<tr><td>PostgreSQL</td><td>comunidade (gratuito)</td><td>sistemas modernos, startups</td></tr>
<tr><td>Oracle Database</td><td>Oracle</td><td>bancos, grandes corporações</td></tr>
<tr><td>SQLite</td><td>comunidade</td><td>dentro de apps de celular; é o que roda neste site</td></tr></table></div>
<h3>Uma história rápida</h3>
<ul class="timeline">
<li><b>Antes dos computadores</b> Fichários, livros-caixa, arquivos de papel.</li>
<li><b>Anos 1960</b> Primeiros sistemas no computador. Modelo <b>hierárquico</b> (em árvore, como um organograma) e de <b>rede</b>.</li>
<li><b>1970</b> Edgar Codd, da IBM, propõe o <b>modelo relacional</b>: dados em tabelas ligadas por chaves.</li>
<li><b>Anos 1970–80</b> Nasce o <b>SQL</b>, a linguagem para conversar com bancos relacionais. Surgem Oracle, DB2 e outros.</li>
<li><b>Anos 1990</b> MySQL, PostgreSQL e SQL Server. O relacional vira padrão.</li>
<li><b>Anos 2000–hoje</b> Internet e <b>Big Data</b> trazem os bancos <b>NoSQL</b> e a nuvem (AWS, Azure, Google Cloud).</li>
</ul>
<h3>Relacional x NoSQL</h3>
<p><b>Relacional</b>: tabelas com colunas fixas, ligadas por chaves, consultadas com SQL. Ótimo para dados estruturados e que precisam estar sempre corretos (estoque, financeiro, rastreabilidade). É o que você aprendeu até aqui.</p>
<p><b>NoSQL</b> ("não só SQL"): formatos mais flexíveis, pensados para volumes gigantes.</p>
<details class="extra"><summary>Para saber mais: tipos de NoSQL e ACID (opcional)</summary>
<ul><li><b>Documento</b> (MongoDB): cada registro é um documento tipo JSON.</li>
<li><b>Chave-valor</b> (Redis): como um dicionário, muito rápido.</li>
<li><b>Colunar</b> (Cassandra): para análises sobre bilhões de linhas.</li>
<li><b>Grafo</b> (Neo4j): para relações, como "amigos de amigos".</li></ul>
<h3>ACID: por que confiar no banco</h3>
<p>Bancos relacionais garantem quatro propriedades nas <b>transações</b> (um conjunto de operações que precisa acontecer junto, como uma transferência bancária):</p>
<ul><li><b>Atomicidade</b>: ou tudo acontece, ou nada.</li><li><b>Consistência</b>: as regras do banco nunca são quebradas.</li><li><b>Isolamento</b>: operações simultâneas não se atrapalham.</li><li><b>Durabilidade</b>: depois de confirmado, não se perde nem se a luz cair.</li></ul>
</details>
`,
resumo:["SGBD é o programa que gerencia o banco (MySQL, SQL Server, PostgreSQL…).","O modelo relacional (tabelas + chaves + SQL) é o padrão nas empresas desde os anos 1990.","NoSQL existe para formatos flexíveis e volumes enormes."],
ex:[
 {quiz:true,q:"O que é um SGBD?",opts:["A planilha onde os dados ficam","O programa que gerencia o banco de dados","A linguagem usada para consultar"],ans:1,why:"SGBD é o software (MySQL, SQL Server…). A linguagem é o SQL."},
 {quiz:true,q:"Quem propôs o modelo relacional?",opts:["Bill Gates","Edgar F. Codd","Charles Bachman"],ans:1,why:"Codd, na IBM, em 1970. Bachman criou um dos primeiros sistemas (IDS)."},
 {quiz:true,q:"Na transferência de dinheiro, sai de uma conta e entra na outra. Se cair a energia no meio, nada acontece. Que propriedade é essa?",opts:["Atomicidade","Durabilidade","Isolamento"],ans:0,why:"Atomicidade: tudo ou nada."}
]},

{id:"tabelas", modulo:"m1", titulo:"Tabelas, linhas, colunas e chaves", encontros:"Encontros 3 e 5", min:25,
objetivos:["Ler uma tabela: linha, coluna e célula","Entender chave primária e chave estrangeira","Rodar seu primeiro SELECT"],
html:`
<p>No modelo relacional, tudo é <b>tabela</b>. Pense numa planilha muito bem-comportada:</p>
<ul>
<li><b>Tabela</b>: guarda um assunto só (fornecedores, lotes, GTAs).</li>
<li><b>Coluna</b> (ou campo, ou atributo): uma característica, como <code>nome</code> ou <code>cidade</code>. Toda linha tem as mesmas colunas, e cada coluna tem um tipo (texto, número, data).</li>
<li><b>Linha</b> (ou registro, ou tupla): um item, como um fornecedor.</li>
</ul>
<h3>Chave primária (PK)</h3>
<p>Toda tabela precisa de uma coluna que identifique cada linha <b>sem nunca repetir</b>, como o brinco SISBOV de um animal ou o CPF de uma pessoa. Essa é a <b>chave primária</b> (<i>primary key</i>). Nas nossas tabelas ela se chama <code>id</code>.</p>
<h3>Chave estrangeira (FK)</h3>
<p>A tabela <code>lote</code> tem uma coluna <code>id_fornecedor</code>. Ela guarda o <code>id</code> do fornecedor daquele lote. Uma coluna que aponta para a chave primária de outra tabela é uma <b>chave estrangeira</b> (<i>foreign key</i>). É o "fio" que liga as tabelas.</p>
${ER_GADO}
<p>Por que não escrever o nome do fornecedor direto no lote? Porque se o nome mudar, você teria que corrigir em centenas de lotes. Com a chave, corrige num lugar só.</p>
<h3>O SELECT mais simples</h3>
<pre class="sql">SELECT * FROM lote;</pre>
<p>Leia assim: "selecione <b>tudo</b> (<code>*</code>) da tabela <code>lote</code>". O ponto e vírgula marca o fim do comando.</p>
<div class="tip"><b>Dica</b>Embaixo do editor do laboratório aparece a lista de tabelas. Clique em qualquer uma para ver o conteúdo.</div>
`,
resumo:["Tabela = assunto; coluna = característica; linha = um item.","Chave primária identifica cada linha sem repetir.","Chave estrangeira aponta para a chave primária de outra tabela.","SELECT * FROM tabela; mostra tudo."],
ex:[
 {q:"Mostre todas as linhas e colunas da tabela <code>lote</code>.",sol:"SELECT * FROM lote;",hint:"SELECT * FROM + nome da tabela."},
 {q:"Mostre todas as GTAs cadastradas.",sol:"SELECT * FROM gta;",hint:"A tabela se chama gta."},
 {quiz:true,q:"Na tabela <code>gta</code>, a coluna <code>id_lote</code> é:",opts:["Chave primária","Chave estrangeira","Uma coluna comum, sem ligação"],ans:1,why:"Ela aponta para lote.id."}
]},

/* ============================== M2 ============================== */
{id:"mer", modulo:"m2", titulo:"Modelo Entidade-Relacionamento (MER)", encontros:"Encontros 3 e 4", min:30,
objetivos:["Identificar entidades, atributos e relacionamentos","Definir a cardinalidade (1:1, 1:N, N:N)","Resolver N:N com tabela associativa"],
html:`
<p>Antes de construir uma casa, alguém desenha a planta. Antes de criar tabelas, a gente desenha o <b>MER</b>: o Modelo Entidade-Relacionamento.</p>
<ul>
<li><b>Entidade</b>: algo do negócio que vale a pena guardar: Fornecedor, Lote, GTA. No desenho, é um retângulo. Vira tabela.</li>
<li><b>Atributo</b>: uma característica da entidade: nome, cidade, peso. Vira coluna.</li>
<li><b>Relacionamento</b>: como as entidades se ligam: o fornecedor <i>vende</i> lotes. No desenho clássico, é um losango.</li>
</ul>
<h3>Cardinalidade: quantos de cada lado?</h3>
<div class="tbl"><table><tr><th>Tipo</th><th>Leitura</th><th>Exemplo</th></tr>
<tr><td>1:1</td><td>um para um</td><td>cada lote tem uma GTA; cada GTA é de um lote</td></tr>
<tr><td>1:N</td><td>um para muitos</td><td>um fornecedor vende vários lotes; cada lote vem de um fornecedor</td></tr>
<tr><td>N:N</td><td>muitos para muitos</td><td>um livro tem vários autores; um autor escreve vários livros</td></tr></table></div>
<p>Truque para descobrir: faça a pergunta dos dois lados. "Um fornecedor pode ter <i>vários</i> lotes?" Sim. "Um lote pode ter <i>vários</i> fornecedores?" Não. Então é 1:N.</p>
${ER_GADO}
<h3>Onde fica a chave estrangeira?</h3>
<p>No 1:N, a FK vai sempre no lado <b>N</b> (muitos). Por isso <code>id_fornecedor</code> está em <code>lote</code>, não o contrário.</p>
<pre class="sql">SELECT * FROM lote WHERE id_fornecedor = 1;</pre>
<h3>E o N:N?</h3>
<p>Muitos-para-muitos não cabe numa coluna. A solução é uma <b>tabela associativa</b> no meio, que guarda os pares. Na biblioteca, <code>livro_autor</code> diz "o livro X tem o autor Y". O livro 7 (O Código Da Vinci) aparece duas vezes, uma para cada autor.</p>
${ER_BIBLIO}
<pre class="sql">SELECT * FROM livro_autor;</pre>
`,
resumo:["Entidade vira tabela; atributo vira coluna.","Cardinalidade: 1:1, 1:N, N:N. Pergunte dos dois lados.","No 1:N, a chave estrangeira fica no lado N.","N:N se resolve com uma tabela associativa."],
ex:[
 {quiz:true,q:"Um fornecedor vende vários lotes, e cada lote vem de um único fornecedor. Que relacionamento é esse?",opts:["1:1","1:N","N:N"],ans:1,why:"Vários de um lado, um do outro: 1:N."},
 {quiz:true,q:"Um veterinário atende várias fazendas, e uma fazenda é atendida por vários veterinários. Como modelar?",opts:["Colocar id_fazenda na tabela veterinario","Criar uma tabela associativa veterinario_fazenda","Colocar os nomes dos veterinários separados por vírgula"],ans:1,why:"N:N sempre pede uma tabela do meio."},
 {q:"Mostre os lotes vendidos pelo fornecedor de <code>id</code> 4.",sol:"SELECT * FROM lote WHERE id_fornecedor = 4;",hint:"Use o primeiro exemplo da aula, trocando o número."},
 {q:"Mostre os pares livro–autor do livro de <code>id_livro</code> 7.",sol:"SELECT * FROM livro_autor WHERE id_livro = 7;",hint:"WHERE id_livro = 7"}
]},

{id:"modelagem", modulo:"m2", titulo:"Modelagem na prática e normalização", encontros:"Encontros 3, 4 e atividade de 03/11", min:30,
objetivos:["Ir dos requisitos ao modelo conceitual, lógico e físico","Usar o brModelo","Evitar repetição de dados (normalização)"],
html:`
<p>Na atividade do curso, cada aluno recebeu um contexto (padaria, locadora, agenda, escola) e precisou: analisar os requisitos, desenhar o modelo conceitual e depois o lógico. Vamos fazer o caminho todo com um exemplo.</p>
<h3>1. Requisitos (as regras do negócio)</h3>
<ul><li>R01: Cadastrar fornecedores com nome, cidade e UF.</li>
<li>R02: Cada compra é um lote, de um fornecedor, com data, categoria, quantidade de cabeças, peso médio e preço da arroba.</li>
<li>R03: Cada lote precisa de uma GTA, com número e data de emissão.</li></ul>
<p>Dica: <b>substantivos</b> nos requisitos costumam virar entidades (fornecedor, lote, GTA). <b>Verbos</b> viram relacionamentos (vende, tem).</p>
<h3>2. Os três níveis</h3>
<div class="steps">
<div><b>Conceitual</b><p>Desenho para conversar com o negócio: retângulos (entidades), losangos (relacionamentos), bolinhas (atributos). Feito no <b>brModelo</b>.</p></div>
<div><b>Lógico</b><p>Tabelas com colunas, chaves primárias e estrangeiras. O brModelo converte o conceitual em lógico.</p></div>
<div><b>Físico</b><p>O código SQL (<code>CREATE TABLE</code>) que cria tudo no SGBD escolhido. O brModelo também gera esse script.</p></div>
</div>
<h3>3. Usando o brModelo</h3>
<ol><li>Baixe em <a href="https://www.sis4.com/brModelo/" target="_blank" rel="noopener">sis4.com/brModelo</a> (gratuito, precisa de Java).</li>
<li>Novo → Modelo Conceitual. Arraste <b>Entidades</b> e dê nomes.</li>
<li>Ligue duas entidades com um <b>Relacionamento</b> e ajuste a cardinalidade de cada lado.</li>
<li>Adicione <b>atributos</b>; marque o identificador (a futura chave primária).</li>
<li>Menu Sistema → Gerar Modelo Lógico. Depois, no lógico, Gerar Esquema Físico (o SQL).</li></ol>
<h3>4. Normalização: não repita dados</h3>
<p>Muita empresa começa assim, numa planilha só:</p>
<div class="tbl"><table><tr><th>lote</th><th>fornecedor</th><th>cidade_fornecedor</th><th>cabecas</th></tr>
<tr><td>1</td><td>Fazenda Boa Vista</td><td>Barretos</td><td>40</td></tr>
<tr><td>3</td><td>Fazenda Boa Vista</td><td>Barretos</td><td>60</td></tr>
<tr><td>9</td><td>Faz. Boa Vista</td><td>Barretos-SP</td><td>55</td></tr></table></div>
<p>Problemas: o nome e a cidade se repetem em cada linha, gastam espaço e, pior, alguém escreve diferente ("Faz. Boa Vista"). Na hora de somar por fornecedor, vira bagunça. <b>Normalizar</b> é separar em tabelas para que cada informação exista em um lugar só. Se você entendeu essa ideia, já entendeu o principal.</p>
<p>As regras clássicas têm nomes que assustam (1FN, 2FN, 3FN), mas dizem coisas simples:</p>
<ul><li><b>1FN</b>: uma célula, um valor. Nada de "Boi, Vaca" na mesma célula.</li>
<li><b>2FN</b>: cada coluna depende da chave inteira da tabela.</li>
<li><b>3FN</b>: uma coluna não depende de outra coluna que não é chave. A cidade depende do fornecedor, não do lote; então vai para a tabela fornecedor.</li></ul>
<p>É exatamente por isso que nossa base tem <code>fornecedor</code> separado de <code>lote</code>.</p>
`,
resumo:["Requisitos → conceitual → lógico → físico.","Substantivos viram entidades; verbos viram relacionamentos.","Normalizar = cada informação em um só lugar, sem repetição."],
ex:[
 {quiz:true,q:"Qual nível do modelo é o código SQL com CREATE TABLE?",opts:["Conceitual","Lógico","Físico"],ans:2,why:"O físico é a implementação no SGBD."},
 {quiz:true,q:"Na planilha \"lote | fornecedor | cidade_fornecedor\", onde a cidade deveria ficar?",opts:["Na tabela lote","Na tabela fornecedor","Numa coluna por lote"],ans:1,why:"A cidade é do fornecedor, não do lote (3FN)."},
 {quiz:true,q:"Uma célula com o valor \"Boi, Vaca, Novilha\" quebra qual regra?",opts:["1FN","2FN","3FN"],ans:0,why:"1FN: um valor por célula."}
]},

/* ============================== M3 ============================== */
{id:"ambiente", modulo:"m3", titulo:"Preparando o ambiente: MySQL e GitHub", encontros:"Encontros 5 e 6", min:30,
objetivos:["Instalar o MySQL e o Workbench","Criar seu banco e conectar","Guardar seus scripts no GitHub"],
html:`
<p>Este site já tem um banco rodando, então você pode estudar sem instalar nada. Mas no trabalho você vai usar um SGBD de verdade. No curso, foi o <b>MySQL</b> com o <b>MySQL Workbench</b> (o programa visual para escrever SQL).</p>
<h3>Instalando o MySQL no Windows</h3>
<ol><li>Baixe o <b>MySQL Installer</b> em <a href="https://dev.mysql.com/downloads/installer/" target="_blank" rel="noopener">dev.mysql.com/downloads/installer</a>.</li>
<li>Escolha a instalação com <b>MySQL Server</b> e <b>MySQL Workbench</b>.</li>
<li>Defina uma senha para o usuário <code>root</code> (o administrador). Anote!</li>
<li>Abra o Workbench, clique na conexão "Local instance" e digite a senha.</li></ol>
<h3>Criando o seu banco</h3>
<pre class="sql nocopy">CREATE DATABASE estudo_gado;
USE estudo_gado;   -- a partir daqui, tudo acontece dentro desse banco
SHOW TABLES;       -- lista as tabelas</pre>
<p>No Workbench, rode a linha com <b>Ctrl+Enter</b> (só a linha do cursor) ou <b>Ctrl+Shift+Enter</b> (tudo). O resultado aparece embaixo.</p>
<div class="tip"><b>Neste site</b>Não precisa de CREATE DATABASE nem USE: você já está dentro de um banco pronto.</div>
<h3>Por que GitHub?</h3>
<p>O curso pediu para entregar as atividades no <b>GitHub</b>: um site onde se guarda código com histórico de versões. Vira também seu <b>portfólio</b>: recrutadores olham.</p>
<ul><li><b>Repositório</b>: uma pasta de projeto no GitHub.</li>
<li><b>Commit</b>: um "salvar com comentário". Cada commit é um ponto do histórico ao qual dá para voltar.</li>
<li><b>Push</b>: enviar seus commits do computador para o GitHub.</li></ul>
<ol><li>Crie a conta em <a href="https://github.com" target="_blank" rel="noopener">github.com</a>.</li>
<li>Crie um repositório, por exemplo <code>aplicacao-de-banco-de-dados</code>.</li>
<li>Instale o <b>GitHub Desktop</b> e clone o repositório (vira uma pasta no seu PC).</li>
<li>Salve seus <code>.sql</code> nessa pasta, escreva um resumo e clique em <b>Commit</b> e depois em <b>Push</b>.</li></ol>
<p>Este próprio site pode morar no seu GitHub. Veja o arquivo README que vem junto.</p>
`,
resumo:["MySQL Server guarda os dados; Workbench é onde você escreve SQL.","CREATE DATABASE cria; USE escolhe o banco.","GitHub: repositório, commit (salvar) e push (enviar)."],
ex:[
 {quiz:true,q:"Para o MySQL saber em qual banco você está trabalhando, você usa:",opts:["OPEN banco;","USE banco;","SELECT banco;"],ans:1,why:"USE nome_do_banco;"},
 {quiz:true,q:"No GitHub, o que é um commit?",opts:["Apagar um arquivo","Salvar uma versão com um comentário","Criar uma conta"],ans:1,why:"Commit registra uma versão no histórico."}
]},

{id:"ddl", modulo:"m3", titulo:"Criar tabelas (DDL)", encontros:"Encontros 5, 6 e 10", min:35,
objetivos:["Escolher o tipo certo para cada coluna","Criar tabelas com PK, FK e NOT NULL","Alterar e apagar tabelas"],
html:`
<p>Na aula anterior você mexeu no <i>conteúdo</i> das tabelas (DML). Agora vamos criar as próprias tabelas. Os comandos que mexem na <i>estrutura</i> formam a <b>DDL</b> (Data Definition Language).</p>
<div class="tbl"><table><tr><th>Comando</th><th>Faz</th></tr>
<tr><td>CREATE TABLE</td><td>cria uma tabela</td></tr><tr><td>ALTER TABLE</td><td>muda uma tabela existente</td></tr>
<tr><td>DROP TABLE</td><td>apaga a tabela inteira, com os dados</td></tr><tr><td>TRUNCATE TABLE</td><td>esvazia a tabela, mantendo a estrutura (MySQL)</td></tr></table></div>
<h3>Tipos de dados</h3>
<div class="tbl"><table><tr><th>Tipo</th><th>Para quê</th><th>Exemplo</th></tr>
<tr><td>INT</td><td>inteiros</td><td>cabeças: 40</td></tr>
<tr><td>DECIMAL(7,2)</td><td>números com vírgula: 7 dígitos no total, 2 depois da vírgula</td><td>preço: 312.50</td></tr>
<tr><td>VARCHAR(100)</td><td>texto de até 100 caracteres</td><td>nome</td></tr>
<tr><td>CHAR(2)</td><td>texto de tamanho fixo</td><td>UF: SP</td></tr>
<tr><td>DATE</td><td>data (AAAA-MM-DD)</td><td>2026-09-02</td></tr>
<tr><td>DATETIME</td><td>data e hora</td><td>2026-09-02 14:30:00</td></tr>
<tr><td>BOOLEAN</td><td>verdadeiro/falso</td><td>ativo</td></tr></table></div>
<p>No SQL, número decimal usa <b>ponto</b>, não vírgula: <code>312.50</code>.</p>
<h3>Criando</h3>
<pre class="sql">CREATE TABLE comprador (
  id INT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  telefone VARCHAR(20)
);
SELECT * FROM comprador;</pre>
<ul><li><code>PRIMARY KEY</code>: chave primária.</li><li><code>NOT NULL</code>: obrigatório.</li><li>Outras restrições úteis: <code>UNIQUE</code> (não repete), <code>DEFAULT valor</code> (valor padrão).</li></ul>
<p>Com chave estrangeira:</p>
<pre class="sql">CREATE TABLE pesagem (
  id INT PRIMARY KEY,
  id_lote INT NOT NULL,
  peso_total_kg DECIMAL(9,1),
  data_pesagem DATE DEFAULT CURRENT_DATE,
  FOREIGN KEY (id_lote) REFERENCES lote(id)
);
SELECT * FROM pesagem;</pre>
<div class="warn"><b>MySQL x este site</b>No MySQL, para o id contar sozinho, escreva <code>id INT PRIMARY KEY AUTO_INCREMENT</code>. Aqui (SQLite) não existe AUTO_INCREMENT; use <code>id INTEGER PRIMARY KEY</code>, que já conta sozinho.</div>
<h3>Alterando</h3>
<pre class="sql">ALTER TABLE fornecedor ADD COLUMN email VARCHAR(100);
SELECT * FROM fornecedor;</pre>
<p>Outros exemplos no MySQL: <code>ALTER TABLE t MODIFY COLUMN nome VARCHAR(150);</code> e <code>ALTER TABLE t DROP COLUMN email;</code>.</p>
<h3>Apagando</h3>
<pre class="sql">DROP TABLE comprador;</pre>
<p>Não tem "desfazer". Em produção, pense duas vezes. Aqui, use o botão Restaurar dados.</p>
`,
resumo:["DDL = estrutura: CREATE, ALTER, DROP.","Escolha o tipo certo: INT, DECIMAL, VARCHAR, DATE.","PRIMARY KEY, NOT NULL, UNIQUE, DEFAULT e FOREIGN KEY são restrições.","MySQL usa AUTO_INCREMENT; aqui, INTEGER PRIMARY KEY."],
ex:[
 {q:"Crie a tabela <code>veterinario</code> com <code>id</code> (inteiro, chave primária), <code>nome</code> (texto até 100, obrigatório) e <code>crmv</code> (texto até 20).",sol:"CREATE TABLE veterinario (id INT PRIMARY KEY, nome VARCHAR(100) NOT NULL, crmv VARCHAR(20));",check:"SELECT name, \"notnull\", pk FROM pragma_table_info('veterinario') ORDER BY name",hint:"Siga o modelo da tabela comprador. NOT NULL vem depois do tipo."},
 {q:"Adicione na tabela <code>fornecedor</code> a coluna <code>telefone</code> (VARCHAR(20)).",sol:"ALTER TABLE fornecedor ADD COLUMN telefone VARCHAR(20);",check:"SELECT name FROM pragma_table_info('fornecedor') ORDER BY name",hint:"ALTER TABLE tabela ADD COLUMN coluna TIPO;"},
 {q:"Crie a tabela <code>vacina</code> com <code>id</code> (chave primária), <code>id_lote</code> (inteiro, obrigatório, chave estrangeira para <code>lote(id)</code>), <code>produto</code> (texto até 60) e <code>data_aplicacao</code> (DATE).",sol:"CREATE TABLE vacina (id INT PRIMARY KEY, id_lote INT NOT NULL, produto VARCHAR(60), data_aplicacao DATE, FOREIGN KEY (id_lote) REFERENCES lote(id));",check:"SELECT (SELECT group_concat(name||':'||\"notnull\"||':'||pk, ',') FROM (SELECT * FROM pragma_table_info('vacina') ORDER BY name)) AS cols, (SELECT \"table\"||'.'||\"to\" FROM pragma_foreign_key_list('vacina')) AS fk",hint:"Igual à tabela pesagem do exemplo."}
]},

{id:"dml", modulo:"m3", titulo:"Inserir, alterar e apagar (DML e CRUD)", encontros:"Encontros 6 a 8 e 12", min:35,
objetivos:["Inserir uma ou várias linhas","Atualizar e apagar com segurança","Entender o CRUD"],
html:`
<p>Até aqui você só <b>leu</b> dados com o SELECT. Agora vai <b>mudar</b> o que está guardado: cadastrar, corrigir e apagar. Esses comandos formam a <b>DML</b> (Data Manipulation Language). Junto com o SELECT, eles fazem o <b>CRUD</b>:</p>
<div class="tbl"><table><tr><th>Letra</th><th>Significa</th><th>SQL</th><th>No sistema</th></tr>
<tr><td>C</td><td>Create</td><td>INSERT</td><td>botão "Cadastrar"</td></tr><tr><td>R</td><td>Read</td><td>SELECT</td><td>tela de consulta</td></tr>
<tr><td>U</td><td>Update</td><td>UPDATE</td><td>botão "Editar"</td></tr><tr><td>D</td><td>Delete</td><td>DELETE</td><td>botão "Excluir"</td></tr></table></div>
<p>Quase todo sistema que você usa no trabalho (ERP, planilhas online, apps) é, no fundo, um CRUD.</p>
<h3>INSERT</h3>
<pre class="sql">INSERT INTO fornecedor (id, nome, cidade, uf)
VALUES (10, 'Fazenda Exemplo', 'Barretos', 'SP');
SELECT * FROM fornecedor;</pre>
<ul><li>Texto e data entre <b>aspas simples</b>. Número sem aspas.</li>
<li>A ordem dos valores segue a ordem das colunas listadas.</li></ul>
<p>Várias linhas de uma vez:</p>
<pre class="sql">INSERT INTO gta (id, id_lote, numero, emissao) VALUES
  (20, 6,  'SP-460001', '2026-10-07'),
  (21, 10, 'SP-462300', '2026-11-09');
SELECT * FROM gta;</pre>
<h3>UPDATE</h3>
<pre class="sql">UPDATE lote SET preco_arroba = 315.00 WHERE id = 1;
SELECT * FROM lote WHERE id = 1;</pre>
<p>Dá para alterar várias colunas: <code>SET cabecas = 41, peso_medio_kg = 538</code>. E fazer conta: <code>SET preco_arroba = preco_arroba * 1.05</code> (aumento de 5%).</p>
<h3>DELETE</h3>
<pre class="sql">DELETE FROM gta WHERE id = 8;
SELECT * FROM gta;</pre>
<div class="warn"><b>A regra de ouro</b>UPDATE e DELETE <b>sem WHERE</b> afetam <b>todas</b> as linhas. Antes de rodar, faça um <code>SELECT</code> com o mesmo WHERE para ver o que vai mudar. O MySQL Workbench até bloqueia isso por padrão ("safe update mode").</div>
<h3>Importando arquivos</h3>
<p>Para colocar muitos dados de uma vez, o MySQL tem o <code>LOAD DATA INFILE 'arquivo.csv' INTO TABLE ...</code>, que apareceu no curso. No Workbench também dá para clicar com o botão direito na tabela → <b>Table Data Import Wizard</b>. Os arquivos CSV deste site estão na pasta <code>dados/</code>.</p>
`,
resumo:["INSERT INTO tabela (colunas) VALUES (...);","UPDATE tabela SET coluna = valor WHERE ...;","DELETE FROM tabela WHERE ...;","Nunca esqueça o WHERE no UPDATE e no DELETE."],
ex:[
 {q:"Cadastre o fornecedor <code>7</code>, nome <code>Fazenda Primavera</code>, cidade <code>Olímpia</code>, UF <code>SP</code>.",sol:"INSERT INTO fornecedor (id, nome, cidade, uf) VALUES (7, 'Fazenda Primavera', 'Olímpia', 'SP');",check:"SELECT id, nome, cidade, uf FROM fornecedor ORDER BY id",hint:"Copie o exemplo do INSERT e troque os valores. Atenção aos acentos."},
 {q:"O preço da arroba do lote <code>2</code> foi renegociado para <code>300</code>. Atualize.",sol:"UPDATE lote SET preco_arroba = 300 WHERE id = 2;",check:"SELECT id, preco_arroba FROM lote ORDER BY id",hint:"UPDATE lote SET ... WHERE id = 2;"},
 {q:"Dê um aumento de 10% no preço da arroba de todos os lotes da categoria <code>Vaca</code>.",sol:"UPDATE lote SET preco_arroba = preco_arroba * 1.10 WHERE categoria = 'Vaca';",check:"SELECT id, ROUND(preco_arroba, 2) FROM lote ORDER BY id",hint:"SET preco_arroba = preco_arroba * 1.10 WHERE categoria = 'Vaca'"},
 {q:"A GTA de <code>id</code> 3 foi cancelada. Apague essa linha.",sol:"DELETE FROM gta WHERE id = 3;",check:"SELECT id FROM gta ORDER BY id",hint:"Não esqueça o WHERE!"}
]},

/* ============================== M4 ============================== */
{id:"select", modulo:"m4", titulo:"Consultar: SELECT, WHERE, ORDER BY", encontros:"Encontros 7 a 9 e 13", min:35,
objetivos:["Escolher colunas","Filtrar linhas com WHERE","Ordenar e limitar resultados"],
html:`
<p>A <b>DQL</b> (Data Query Language) tem um comando só, o <code>SELECT</code>, e é o que você mais vai usar. A ordem das partes é sempre esta:</p>
<pre class="sql">SELECT nome, cidade        -- 1. quais colunas
FROM fornecedor            -- 2. de qual tabela
WHERE uf = 'SP'            -- 3. só as linhas que passam no filtro
ORDER BY nome;             -- 4. em que ordem</pre>
<p>Tudo depois de <code>--</code> é <b>comentário</b>: o banco ignora. Use para explicar seu código.</p>
<h3>Comparações</h3>
<div class="tbl"><table><tr><th>Sinal</th><th>Significa</th><th>Exemplo</th></tr>
<tr><td>=</td><td>igual</td><td>categoria = 'Boi'</td></tr><tr><td>&lt;&gt; ou !=</td><td>diferente</td><td>uf &lt;&gt; 'SP'</td></tr>
<tr><td>&gt; &nbsp; &lt;</td><td>maior, menor</td><td>cabecas &gt; 40</td></tr><tr><td>&gt;= &nbsp; &lt;=</td><td>maior ou igual, menor ou igual</td><td>preco_arroba &lt;= 300</td></tr></table></div>
<h3>Ordenar</h3>
<pre class="sql">SELECT id, categoria, cabecas
FROM lote
ORDER BY cabecas DESC;</pre>
<p><code>ASC</code> (padrão) = crescente, A→Z. <code>DESC</code> = decrescente. Dá para ordenar por mais de uma coluna: <code>ORDER BY categoria, cabecas DESC</code>.</p>
<h3>Limitar</h3>
<pre class="sql">SELECT id, cabecas FROM lote ORDER BY cabecas DESC LIMIT 3;</pre>
<p>Os 3 maiores lotes. (No SQL Server é diferente: <code>SELECT TOP 3 ...</code>.)</p>
<h3>Colunas calculadas e apelidos</h3>
<pre class="sql">SELECT id,
       cabecas * peso_medio_kg AS peso_total_kg
FROM lote;</pre>
<p><code>AS</code> dá um nome à coluna no resultado. Se o nome tiver espaço, use aspas: <code>AS "Peso total"</code>.</p>
`,
resumo:["SELECT colunas FROM tabela WHERE filtro ORDER BY coluna;","DESC inverte a ordem; LIMIT pega os primeiros.","AS dá apelido a uma coluna."],
ex:[
 {q:"Liste todos os lotes da categoria <code>Boi</code>.",sol:"SELECT * FROM lote WHERE categoria = 'Boi';",hint:"WHERE categoria = 'Boi'"},
 {q:"Mostre <code>id</code> e <code>cabecas</code> dos lotes com mais de 40 cabeças, do maior para o menor.",sol:"SELECT id, cabecas FROM lote WHERE cabecas > 40 ORDER BY cabecas DESC;",hint:"WHERE cabecas > 40 ORDER BY cabecas DESC"},
 {q:"Mostre <code>nome</code> e <code>cidade</code> dos fornecedores de SP, em ordem alfabética de nome.",sol:"SELECT nome, cidade FROM fornecedor WHERE uf = 'SP' ORDER BY nome;",hint:"É o primeiro exemplo da aula."},
 {q:"Mostre o <code>id</code> e o <code>preco_arroba</code> dos 2 lotes mais baratos.",sol:"SELECT id, preco_arroba FROM lote ORDER BY preco_arroba LIMIT 2;",hint:"ORDER BY preco_arroba (crescente) LIMIT 2"}
]},

{id:"filtros", modulo:"m4", titulo:"Filtros mais espertos", encontros:"Encontros 9 a 11", min:30,
objetivos:["Combinar condições com AND, OR e NOT","Usar IN, BETWEEN e LIKE","Lidar com NULL e DISTINCT"],
html:`
<h3>AND, OR, NOT</h3>
<pre class="sql">SELECT * FROM lote
WHERE categoria = 'Boi' AND cabecas >= 50;</pre>
<p><code>AND</code> exige as duas condições. <code>OR</code> aceita qualquer uma. <code>NOT</code> inverte. Ao misturar AND e OR, use <b>parênteses</b>: <code>WHERE (categoria = 'Vaca' OR categoria = 'Novilha') AND cabecas &gt; 25</code>.</p>
<h3>IN: está na lista?</h3>
<pre class="sql">SELECT * FROM fornecedor WHERE uf IN ('MG', 'GO');</pre>
<h3>BETWEEN: está na faixa? (inclui as pontas)</h3>
<pre class="sql">SELECT * FROM lote WHERE data_compra BETWEEN '2026-10-01' AND '2026-10-31';</pre>
<h3>LIKE: procura um pedaço do texto</h3>
<div class="tbl"><table><tr><th>Padrão</th><th>Encontra</th></tr>
<tr><td>'Fazenda%'</td><td>começa com "Fazenda"</td></tr><tr><td>'%Rio%'</td><td>tem "Rio" em qualquer lugar</td></tr>
<tr><td>'%a'</td><td>termina com "a"</td></tr><tr><td>'SP-45____'</td><td><code>_</code> = exatamente um caractere</td></tr></table></div>
<pre class="sql">SELECT nome FROM fornecedor WHERE nome LIKE '%Rio%';</pre>
<h3>DISTINCT: sem repetidos</h3>
<pre class="sql">SELECT DISTINCT categoria FROM lote;</pre>
<h3>NULL: o vazio</h3>
<p>Uma célula sem valor é <code>NULL</code>. NULL não é zero nem texto vazio: é "não sei". Por isso <code>= NULL</code> não funciona; use <code>IS NULL</code> ou <code>IS NOT NULL</code>.</p>
<p>No exemplo abaixo, a primeira linha cadastra um fornecedor sem cidade (o comando INSERT é o assunto da próxima aula), e a segunda procura quem está sem cidade:</p>
<pre class="sql">INSERT INTO fornecedor (id, nome) VALUES (30, 'Fornecedor sem cidade');
SELECT * FROM fornecedor WHERE cidade IS NULL;</pre>
`,
resumo:["AND = todas; OR = qualquer; use parênteses ao misturar.","IN (lista), BETWEEN a AND b, LIKE com % e _.","DISTINCT tira repetidos; NULL se testa com IS NULL."],
ex:[
 {q:"Liste o <code>nome</code> dos fornecedores cujo nome começa com <code>Fazenda</code>.",sol:"SELECT nome FROM fornecedor WHERE nome LIKE 'Fazenda%';",hint:"LIKE 'Fazenda%'"},
 {q:"Liste todos os lotes comprados em setembro de 2026.",sol:"SELECT * FROM lote WHERE data_compra BETWEEN '2026-09-01' AND '2026-09-30';",hint:"BETWEEN '2026-09-01' AND '2026-09-30'"},
 {q:"Liste os lotes de <code>Vaca</code> ou <code>Novilha</code> com preço da arroba acima de 290.",sol:"SELECT * FROM lote WHERE categoria IN ('Vaca','Novilha') AND preco_arroba > 290;",hint:"Combine IN (...) com AND."},
 {q:"Liste as UFs distintas dos fornecedores.",sol:"SELECT DISTINCT uf FROM fornecedor;",hint:"SELECT DISTINCT ..."}
]},

{id:"funcoes", modulo:"m4", titulo:"Funções de texto, número e data", encontros:"Encontros 11 e 21", min:30,
objetivos:["Transformar textos (maiúsculas, tamanho, pedaços)","Arredondar e calcular","Trabalhar com datas"],
html:`
<p><b>Funções de linha</b> transformam o valor de cada linha, sem mudar o que está gravado na tabela. Caíram na atividade "select (upper, lower, char_length, left, round, current_timestamp)".</p>
<h3>Texto</h3>
<div class="tbl"><table><tr><th>Função</th><th>Faz</th><th>Exemplo → resultado</th></tr>
<tr><td>UPPER(t)</td><td>maiúsculas</td><td>UPPER('boi') → BOI</td></tr><tr><td>LOWER(t)</td><td>minúsculas</td><td>LOWER('SP') → sp</td></tr>
<tr><td>CHAR_LENGTH(t)</td><td>nº de caracteres</td><td>CHAR_LENGTH('Colina') → 6</td></tr>
<tr><td>SUBSTR(t, início, qtd)</td><td>pedaço do texto</td><td>SUBSTR('SP-458201', 1, 2) → SP</td></tr>
<tr><td>LEFT(t, n)</td><td>n primeiros (MySQL/SQL Server)</td><td>LEFT('SP-458201', 2) → SP</td></tr>
<tr><td>REPLACE(t, de, para)</td><td>troca trechos</td><td>REPLACE('Faz. X', 'Faz.', 'Fazenda')</td></tr>
<tr><td>TRIM(t)</td><td>tira espaços das pontas</td><td>TRIM('  Boi ') → Boi</td></tr>
<tr><td>CONCAT(a, b)</td><td>junta textos</td><td>CONCAT(cidade, '-', uf) → Barretos-SP</td></tr></table></div>
<pre class="sql">SELECT UPPER(nome) AS nome,
       CONCAT(cidade, '-', uf) AS local,
       CHAR_LENGTH(nome) AS letras
FROM fornecedor;</pre>
<div class="warn"><b>Neste site</b><code>LEFT(t, n)</code> não funciona aqui (no SQLite, LEFT é palavra reservada). Use <code>SUBSTR(t, 1, n)</code>, que faz o mesmo e também existe no MySQL. No SQLite, juntar textos também pode ser feito com <code>||</code>: <code>cidade || '-' || uf</code>.</div>
<h3>Número</h3>
<p>Conta normal: <code>+ - * /</code>. <code>ROUND(x, 2)</code> arredonda para 2 casas. Valor de um lote (simplificado: peso vivo ÷ 15 kg por arroba):</p>
<pre class="sql">SELECT id,
       ROUND(cabecas * peso_medio_kg / 15, 1) AS arrobas,
       ROUND(cabecas * peso_medio_kg / 15 * preco_arroba, 2) AS valor_lote
FROM lote;</pre>
<div class="tip"><b>Cuidado com divisão de inteiros</b>No SQLite (e no SQL Server), <code>7 / 2</code> dá <code>3</code>, porque os dois são inteiros. Escreva <code>7 / 2.0</code> para obter 3.5.</div>
<h3>Data</h3>
<div class="tbl"><table><tr><th>Função (MySQL)</th><th>Faz</th></tr>
<tr><td>NOW() ou CURRENT_TIMESTAMP</td><td>data e hora de agora</td></tr><tr><td>CURDATE()</td><td>data de hoje</td></tr>
<tr><td>YEAR(d), MONTH(d), DAY(d)</td><td>ano, mês, dia de uma data</td></tr>
<tr><td>DATEDIFF(d1, d2)</td><td>dias entre duas datas</td></tr></table></div>
<pre class="sql">SELECT id, data_compra,
       YEAR(data_compra) AS ano,
       MONTH(data_compra) AS mes,
       DATEDIFF(CURDATE(), data_compra) AS dias_desde_compra
FROM lote;</pre>
<p>Estas funções de data do MySQL foram adaptadas para funcionar aqui também.</p>
`,
resumo:["Texto: UPPER, LOWER, CHAR_LENGTH, SUBSTR, REPLACE, TRIM, CONCAT.","Número: ROUND(x, casas); cuidado com divisão de inteiros.","Data: NOW, CURDATE, YEAR, MONTH, DAY, DATEDIFF."],
ex:[
 {q:"Mostre o <code>nome</code> de todos os fornecedores em letras maiúsculas.",sol:"SELECT UPPER(nome) FROM fornecedor;",hint:"UPPER(nome)"},
 {q:"Mostre o <code>numero</code> de cada GTA e, numa segunda coluna, só a sigla do estado (os 2 primeiros caracteres).",sol:"SELECT numero, SUBSTR(numero, 1, 2) FROM gta;",hint:"SUBSTR(numero, 1, 2)"},
 {q:"Mostre o <code>id</code> de cada lote e o peso total do lote em <b>toneladas</b> (cabecas × peso_medio_kg ÷ 1000), arredondado para 1 casa.",sol:"SELECT id, ROUND(cabecas * peso_medio_kg / 1000.0, 1) FROM lote;",hint:"ROUND(cabecas * peso_medio_kg / 1000.0, 1)"},
 {q:"Liste o <code>id</code> e a <code>data_compra</code> dos lotes comprados no mês 10 (outubro), usando a função MONTH.",sol:"SELECT id, data_compra FROM lote WHERE MONTH(data_compra) = 10;",hint:"WHERE MONTH(data_compra) = 10"}
]},

{id:"agregacao", modulo:"m4", titulo:"Resumir dados: COUNT, SUM, GROUP BY", encontros:"Encontros 14 e 17", min:35,
objetivos:["Contar, somar e tirar médias","Agrupar com GROUP BY","Filtrar grupos com HAVING"],
html:`
<p><b>Funções de agregação</b> transformam muitas linhas em um número só. São a base de qualquer relatório.</p>
<div class="tbl"><table><tr><th>Função</th><th>Faz</th></tr><tr><td>COUNT(*)</td><td>conta linhas</td></tr><tr><td>COUNT(coluna)</td><td>conta valores não nulos</td></tr>
<tr><td>SUM(col)</td><td>soma</td></tr><tr><td>AVG(col)</td><td>média</td></tr><tr><td>MIN(col) / MAX(col)</td><td>menor / maior</td></tr></table></div>
<pre class="sql">SELECT COUNT(*) AS qtd_lotes,
       SUM(cabecas) AS total_cabecas,
       ROUND(AVG(preco_arroba), 2) AS preco_medio,
       MAX(peso_medio_kg) AS maior_peso
FROM lote;</pre>
<h3>GROUP BY: um resumo por grupo</h3>
<p>"Quantas cabeças por categoria?" Agrupe pela coluna do "por":</p>
<pre class="sql">SELECT categoria, SUM(cabecas) AS total
FROM lote
GROUP BY categoria
ORDER BY total DESC;</pre>
<p>Regra: toda coluna no SELECT que <b>não</b> está dentro de uma função de agregação precisa estar no GROUP BY.</p>
<h3>HAVING: filtro depois de agrupar</h3>
<p><code>WHERE</code> filtra <i>linhas</i> antes de agrupar. <code>HAVING</code> filtra <i>grupos</i> depois:</p>
<pre class="sql">SELECT id_fornecedor, COUNT(*) AS lotes, SUM(cabecas) AS cabecas
FROM lote
WHERE categoria = 'Boi'          -- só bois
GROUP BY id_fornecedor
HAVING SUM(cabecas) > 50;        -- só quem passou de 50 cabeças</pre>
<h3>A ordem completa do SELECT</h3>
<pre class="nocopy">SELECT    colunas
FROM      tabela
WHERE     filtro de linhas
GROUP BY  agrupamento
HAVING    filtro de grupos
ORDER BY  ordenação
LIMIT     quantidade;</pre>
`,
resumo:["COUNT, SUM, AVG, MIN, MAX resumem várias linhas.","GROUP BY cria um resumo por grupo.","WHERE filtra linhas antes; HAVING filtra grupos depois."],
ex:[
 {q:"Quantas cabeças foram compradas no total?",sol:"SELECT SUM(cabecas) FROM lote;",hint:"SUM(cabecas)"},
 {q:"Quantos lotes existem de cada <code>categoria</code>? (categoria e quantidade)",sol:"SELECT categoria, COUNT(*) FROM lote GROUP BY categoria;",hint:"COUNT(*) com GROUP BY categoria."},
 {q:"Mostre a <code>categoria</code> e a média de <code>peso_medio_kg</code> de cada uma, arredondada para 1 casa.",sol:"SELECT categoria, ROUND(AVG(peso_medio_kg), 1) FROM lote GROUP BY categoria;",hint:"ROUND(AVG(peso_medio_kg), 1)"},
 {q:"Mostre o <code>id_fornecedor</code> e quantos lotes cada um vendeu, só para quem vendeu 2 lotes ou mais.",sol:"SELECT id_fornecedor, COUNT(*) FROM lote GROUP BY id_fornecedor HAVING COUNT(*) >= 2;",hint:"HAVING COUNT(*) >= 2"}
]},

/* ============================== M5 ============================== */
{id:"inner-join", modulo:"m5", titulo:"Juntar tabelas: INNER JOIN", encontros:"Encontros 15 a 17", min:40,
objetivos:["Entender por que juntar tabelas","Escrever INNER JOIN com apelidos","Juntar 3 tabelas e resumir"],
html:`
<p>O lote só guarda o <code>id_fornecedor</code>. Para mostrar o <b>nome</b> do fornecedor ao lado do lote, a gente junta as duas tabelas pelo fio que as liga:</p>
<pre class="sql">SELECT f.nome, l.id AS lote, l.cabecas
FROM lote l
INNER JOIN fornecedor f ON f.id = l.id_fornecedor;</pre>
<ul><li><code>lote l</code>, <code>fornecedor f</code>: apelidos curtos para as tabelas. Aí <code>f.nome</code> quer dizer "a coluna nome da tabela f".</li>
<li><code>ON f.id = l.id_fornecedor</code>: a regra de casamento.</li>
<li><code>INNER JOIN</code> só mostra linhas que acharam par dos <b>dois</b> lados. O Sítio São José não vendeu lote, então não aparece.</li></ul>
<figure class="venn" aria-label="Diagrama: INNER JOIN mostra só a interseção"><svg viewBox="0 0 220 120" width="220" height="120"><circle cx="85" cy="60" r="50" class="v1"/><circle cx="135" cy="60" r="50" class="v2"/><path d="M110 16.7 A50 50 0 0 1 110 103.3 A50 50 0 0 1 110 16.7Z" class="vi"/><text x="55" y="64">lote</text><text x="140" y="64">fornecedor</text></svg><figcaption>INNER JOIN: só a parte em comum</figcaption></figure>
<h3>Juntando três tabelas</h3>
<pre class="sql">SELECT g.numero AS gta, l.id AS lote, f.nome AS fornecedor
FROM gta g
JOIN lote l       ON l.id = g.id_lote
JOIN fornecedor f ON f.id = l.id_fornecedor
ORDER BY g.numero;</pre>
<p>Só <code>JOIN</code> é o mesmo que <code>INNER JOIN</code>. Vá encaixando uma tabela por vez, sempre pelo fio (FK → PK).</p>
<h3>JOIN + GROUP BY = relatório</h3>
<pre class="sql">SELECT f.nome, COUNT(*) AS lotes, SUM(l.cabecas) AS cabecas
FROM lote l
JOIN fornecedor f ON f.id = l.id_fornecedor
GROUP BY f.nome
ORDER BY cabecas DESC;</pre>
${ER_GADO}
`,
resumo:["JOIN junta tabelas pela chave estrangeira: ON pk = fk.","INNER JOIN mostra só o que tem par dos dois lados.","Use apelidos (l, f, g) e encaixe uma tabela por vez."],
ex:[
 {q:"Mostre o <code>id</code> de cada lote, a <code>data_compra</code> e a <code>cidade</code> do fornecedor.",sol:"SELECT l.id, l.data_compra, f.cidade FROM lote l JOIN fornecedor f ON f.id = l.id_fornecedor;",hint:"Igual ao primeiro exemplo, trocando as colunas."},
 {q:"Mostre o <code>numero</code> de cada GTA ao lado da <code>categoria</code> do lote.",sol:"SELECT g.numero, l.categoria FROM gta g JOIN lote l ON l.id = g.id_lote;",hint:"ON l.id = g.id_lote"},
 {q:"Para cada <code>uf</code> de fornecedor, mostre o total de cabeças compradas.",sol:"SELECT f.uf, SUM(l.cabecas) FROM lote l JOIN fornecedor f ON f.id = l.id_fornecedor GROUP BY f.uf;",hint:"JOIN + GROUP BY f.uf"},
 {q:"Mostre o <code>titulo</code> de cada livro e o <code>nome</code> da sua editora.",sol:"SELECT l.titulo, e.nome FROM livro l JOIN editora e ON e.id = l.id_editora;",hint:"ON e.id = l.id_editora"}
]},

{id:"outer-join", modulo:"m5", titulo:"LEFT JOIN e joins não idênticas", encontros:"Encontros 17 a 19", min:40,
objetivos:["Mostrar linhas sem par com LEFT JOIN","Achar o que está faltando (IS NULL)","Juntar por faixa (non-equi join)"],
html:`
<h3>LEFT JOIN</h3>
<p>Pergunta clássica da rastreabilidade: "tem lote sem GTA?". Com INNER JOIN, os lotes sem GTA somem. Com <code>LEFT JOIN</code>, <b>todos</b> os lotes aparecem; onde não há GTA, as colunas dela vêm <code>NULL</code>:</p>
<pre class="sql">SELECT l.id AS lote, l.data_compra, g.numero AS gta
FROM lote l
LEFT JOIN gta g ON g.id_lote = l.id;</pre>
<figure class="venn" aria-label="Diagrama: LEFT JOIN mostra todo o lado esquerdo"><svg viewBox="0 0 220 120" width="220" height="120"><circle cx="85" cy="60" r="50" class="vi"/><circle cx="135" cy="60" r="50" class="v2"/><path d="M110 16.7 A50 50 0 0 1 110 103.3 A50 50 0 0 1 110 16.7Z" class="vi"/><text x="58" y="64">lote</text><text x="150" y="64">gta</text></svg><figcaption>LEFT JOIN: tudo da esquerda + o que tiver par</figcaption></figure>
<p>"Esquerda" é a tabela antes do JOIN. Existe também o <code>RIGHT JOIN</code> (tudo da direita), mas quase todo mundo prefere trocar a ordem das tabelas e usar LEFT.</p>
<h3>Achar o que falta</h3>
<pre class="sql">SELECT l.id AS lote_sem_gta, l.data_compra
FROM lote l
LEFT JOIN gta g ON g.id_lote = l.id
WHERE g.id IS NULL;</pre>
<p>Esse padrão (LEFT JOIN + IS NULL) responde "quem não tem...": fornecedor sem compra, lote sem GTA, livro sem exemplar.</p>
<div class="tip"><b>COALESCE</b><code>COALESCE(valor, 0)</code> troca NULL por 0. Bom em relatórios: fornecedor sem compra aparece com 0 cabeças, e não vazio.</div>
<h3>Join não idêntica (non-equi join)</h3>
<p>O casamento nem sempre é por "igual". A tabela <code>faixa_peso</code> diz: até 419,9 kg = Leve; 420 a 499,9 = Médio; 500 ou mais = Pesado.</p>
<pre class="sql">SELECT * FROM faixa_peso;</pre>
<pre class="sql">SELECT l.id, l.peso_medio_kg, fp.nome AS faixa
FROM lote l
JOIN faixa_peso fp ON l.peso_medio_kg BETWEEN fp.peso_min AND fp.peso_max;</pre>
<p>Foi o que caiu na atividade do encontro 17, com faixas de preço de produtos de padaria (Barato, Intermediário, Caro).</p>
`,
resumo:["LEFT JOIN mantém tudo da tabela da esquerda.","LEFT JOIN + WHERE x.id IS NULL encontra o que falta.","COALESCE troca NULL por um valor.","Non-equi join: ON com BETWEEN, >, <."],
ex:[
 {q:"Liste o <code>id</code> dos lotes que <b>não</b> têm GTA.",sol:"SELECT l.id FROM lote l LEFT JOIN gta g ON g.id_lote = l.id WHERE g.id IS NULL;",hint:"É o segundo exemplo da aula."},
 {q:"Liste o <code>nome</code> dos fornecedores que não venderam nenhum lote.",sol:"SELECT f.nome FROM fornecedor f LEFT JOIN lote l ON l.id_fornecedor = f.id WHERE l.id IS NULL;",hint:"Comece pelo fornecedor (esquerda) e filtre onde o lote é NULL."},
 {q:"Mostre o <code>nome</code> de todos os fornecedores e o total de cabeças de cada um, com 0 para quem não vendeu.",sol:"SELECT f.nome, COALESCE(SUM(l.cabecas), 0) FROM fornecedor f LEFT JOIN lote l ON l.id_fornecedor = f.id GROUP BY f.nome;",hint:"LEFT JOIN + GROUP BY f.nome + COALESCE(SUM(l.cabecas), 0)"},
 {q:"Conte quantos lotes caem em cada faixa de peso (nome da faixa e quantidade).",sol:"SELECT fp.nome, COUNT(*) FROM lote l JOIN faixa_peso fp ON l.peso_medio_kg BETWEEN fp.peso_min AND fp.peso_max GROUP BY fp.nome;",hint:"Último exemplo + GROUP BY fp.nome."}
]},

{id:"subconsultas", modulo:"m5", titulo:"Subconsultas e views", encontros:"Conteúdo extra", min:30,
objetivos:["Usar uma consulta dentro de outra","Salvar uma consulta como view"],
html:`
<p>Este tema não estava nos slides, mas aparece em toda vaga de analista. Vale a pena.</p>
<h3>Subconsulta</h3>
<p>"Quais lotes pagaram acima da média?" Primeiro você precisa da média; depois, compara. Dá para fazer tudo junto, colocando uma consulta dentro de outra, entre parênteses:</p>
<pre class="sql">SELECT id, preco_arroba
FROM lote
WHERE preco_arroba > (SELECT AVG(preco_arroba) FROM lote);</pre>
<p>Com <code>IN</code>, a subconsulta devolve uma lista:</p>
<pre class="sql">SELECT nome FROM fornecedor
WHERE id IN (SELECT id_fornecedor FROM lote WHERE categoria = 'Vaca');</pre>
<h3>View: uma consulta com nome</h3>
<p>Se você roda sempre o mesmo relatório, salve como <b>view</b>. Ela se comporta como uma tabela, mas é calculada na hora com os dados atuais:</p>
<pre class="sql">CREATE VIEW resumo_fornecedor AS
SELECT f.nome, COUNT(l.id) AS lotes, COALESCE(SUM(l.cabecas), 0) AS cabecas
FROM fornecedor f
LEFT JOIN lote l ON l.id_fornecedor = f.id
GROUP BY f.nome;

SELECT * FROM resumo_fornecedor ORDER BY cabecas DESC;</pre>
<p>Views são ótimas para o Power BI: você entrega ao painel uma "tabela" já limpa e resumida.</p>
`,
resumo:["Subconsulta: um SELECT entre parênteses dentro de outro.","View: consulta salva com nome; usa como tabela."],
ex:[
 {q:"Liste o <code>id</code> e as <code>cabecas</code> dos lotes com mais cabeças que a média.",sol:"SELECT id, cabecas FROM lote WHERE cabecas > (SELECT AVG(cabecas) FROM lote);",hint:"WHERE cabecas > (SELECT AVG(cabecas) FROM lote)"},
 {q:"Liste o <code>titulo</code> dos livros que têm algum exemplar <code>EMPRESTADO</code>.",sol:"SELECT titulo FROM livro WHERE id IN (SELECT id_livro FROM exemplar WHERE status = 'EMPRESTADO');",hint:"WHERE id IN (SELECT id_livro FROM exemplar WHERE ...)"},
 {q:"Crie uma view chamada <code>lotes_sp</code> com todos os lotes de fornecedores de SP (todas as colunas do lote).",sol:"CREATE VIEW lotes_sp AS SELECT l.* FROM lote l JOIN fornecedor f ON f.id = l.id_fornecedor WHERE f.uf = 'SP';",check:"SELECT * FROM lotes_sp ORDER BY id",hint:"CREATE VIEW lotes_sp AS SELECT l.* FROM lote l JOIN fornecedor f ... WHERE f.uf = 'SP';"}
]},

/* ============================== M6 ============================== */
{id:"dcl", modulo:"m6", titulo:"Usuários e permissões (DCL)", encontros:"Encontro 7", min:20,
objetivos:["Criar usuários","Dar e tirar permissões","Aplicar o princípio do menor privilégio"],
html:`
<p>Na empresa, nem todo mundo pode apagar dados. A <b>DCL</b> (Data Control Language) controla quem pode fazer o quê.</p>
<p>O curso comparou com as permissões de arquivo do Linux: <b>R</b>ead (ler), <b>W</b>rite (escrever), e<b>X</b>ecute (executar). No banco, as permissões equivalentes são SELECT (ler), INSERT/UPDATE/DELETE (escrever) e EXECUTE (rodar procedimentos).</p>
<pre class="nocopy">-- MySQL
CREATE USER 'analista'@'localhost' IDENTIFIED BY 'uma_senha_forte';

GRANT SELECT ON estudo_gado.* TO 'analista'@'localhost';           -- só consulta
GRANT SELECT, INSERT, UPDATE ON estudo_gado.lote TO 'operador'@'%'; -- só a tabela lote

REVOKE INSERT ON estudo_gado.lote FROM 'operador'@'%';              -- tira permissão
SHOW GRANTS FOR 'analista'@'localhost';                            -- ver permissões</pre>
<ul><li><code>estudo_gado.*</code> = todas as tabelas do banco; <code>estudo_gado.lote</code> = só uma.</li>
<li><code>'localhost'</code> = só da própria máquina; <code>'%'</code> = de qualquer lugar.</li></ul>
<div class="tip"><b>Neste site</b>Estes comandos não rodam aqui, porque o banco do navegador não tem usuários. Rode no seu MySQL.</div>
<h3>Menor privilégio</h3>
<p>Cada pessoa ou sistema recebe <b>só</b> o que precisa. Quem monta relatório no Power BI recebe SELECT. O sistema de cadastro recebe INSERT e UPDATE nas suas tabelas. Só o administrador (DBA) tem tudo. Isso limita o estrago de um erro ou de uma senha vazada, e ajuda a cumprir a LGPD.</p>
<h3>As quatro famílias do SQL</h3>
<div class="tbl"><table><tr><th>Família</th><th>Mexe em</th><th>Comandos</th></tr>
<tr><td>DDL</td><td>estrutura</td><td>CREATE, ALTER, DROP</td></tr><tr><td>DML</td><td>dados</td><td>INSERT, UPDATE, DELETE</td></tr>
<tr><td>DQL</td><td>consulta</td><td>SELECT</td></tr><tr><td>DCL</td><td>permissões</td><td>GRANT, REVOKE</td></tr></table></div>
`,
resumo:["CREATE USER cria; GRANT dá; REVOKE tira.","Menor privilégio: só o necessário.","DDL, DML, DQL, DCL."],
ex:[
 {quiz:true,q:"Um analista só precisa ler dados para relatórios. Qual permissão?",opts:["GRANT ALL","GRANT SELECT","Usar a senha do root"],ans:1,why:"Só leitura: SELECT."},
 {quiz:true,q:"Qual família de comandos tem o GRANT?",opts:["DDL","DML","DCL"],ans:2,why:"DCL = controle de acesso."},
 {quiz:true,q:"Qual família tem o ALTER TABLE?",opts:["DDL","DML","DQL"],ans:0,why:"ALTER muda a estrutura: DDL."}
]},

{id:"sqlserver", modulo:"m6", titulo:"SQL Server e o SQL no dia a dia", encontros:"Encontros 20 a 22", min:25,
objetivos:["Saber as diferenças entre MySQL e SQL Server","Conhecer as ferramentas","Entender como empresas usam SQL"],
html:`
<p>MySQL e SQL Server falam "dialetos" da mesma língua. Uns 90% são iguais. O que muda:</p>
<div class="tbl"><table><tr><th>O quê</th><th>MySQL</th><th>SQL Server (T-SQL)</th></tr>
<tr><td>Primeiros N</td><td>SELECT ... LIMIT 5</td><td>SELECT TOP 5 ...</td></tr>
<tr><td>Id automático</td><td>AUTO_INCREMENT</td><td>IDENTITY(1,1)</td></tr>
<tr><td>Agora</td><td>NOW()</td><td>GETDATE()</td></tr>
<tr><td>Tamanho do texto</td><td>CHAR_LENGTH()</td><td>LEN()</td></tr>
<tr><td>Juntar textos</td><td>CONCAT(a, b)</td><td>CONCAT(a, b) ou a + b</td></tr>
<tr><td>Trocar NULL</td><td>IFNULL / COALESCE</td><td>ISNULL / COALESCE</td></tr>
<tr><td>Texto com acento</td><td>VARCHAR</td><td>NVARCHAR</td></tr>
<tr><td>Ferramenta</td><td>MySQL Workbench</td><td>SSMS ou Azure Data Studio</td></tr></table></div>
<pre class="nocopy">-- SQL Server
CREATE TABLE fornecedor (
  id INT IDENTITY(1,1) PRIMARY KEY,
  nome NVARCHAR(100) NOT NULL
);
SELECT TOP 5 nome, LEN(nome) AS letras, GETDATE() AS agora FROM fornecedor;</pre>
<h3>Qual é melhor?</h3>
<p>Depende. <b>MySQL</b>: gratuito, leve, domina sites e sistemas web. <b>SQL Server</b>: forte em empresas que já usam Microsoft (Windows, Excel, Power BI, Azure), com ferramentas de relatório e integração. Saber um facilita muito aprender o outro.</p>
<h3>Só dá para usar SQL pelo Workbench?</h3>
<p>Não. Na empresa, o ERP e os apps conversam com o banco por código. Analistas usam Workbench, SSMS, DBeaver, Excel (Obter Dados) e Power BI. Muitas vezes você recebe só permissão de leitura num banco de réplica, para não pesar o sistema principal.</p>
`,
resumo:["MySQL: LIMIT, AUTO_INCREMENT, NOW(). SQL Server: TOP, IDENTITY, GETDATE().","Saber um dialeto facilita o outro.","Analistas acessam o banco por várias ferramentas; o SQL é o mesmo."],
ex:[
 {quiz:true,q:"No SQL Server, como pegar os 5 primeiros resultados?",opts:["SELECT TOP 5 * FROM lote","SELECT * FROM lote LIMIT 5","SELECT FIRST(5) FROM lote"],ans:0,why:"TOP vem logo depois do SELECT."},
 {quiz:true,q:"Qual é o equivalente de AUTO_INCREMENT no SQL Server?",opts:["SERIAL","IDENTITY(1,1)","SEQUENCE()"],ans:1,why:"IDENTITY(início, incremento)."},
 {quiz:true,q:"GETDATE() no SQL Server corresponde a qual função do MySQL?",opts:["NOW()","DATE()","TODAY()"],ans:0,why:"Ambas trazem data e hora atuais."}
]},

/* ============================== M7 ============================== */
{id:"powerbi-intro", modulo:"m7", titulo:"Power BI: visão geral", encontros:"Encontros 23 a 25", min:25,
objetivos:["Entender o papel do Power BI","Conhecer Desktop, Serviço e Mobile","Conhecer o fluxo completo"],
html:`
<p>O <b>Power BI</b> é a ferramenta da Microsoft para transformar dados em <b>painéis visuais</b> (dashboards). Ele não substitui o banco: ele <b>lê</b> do banco, de planilhas ou de outros sistemas, e desenha gráficos interativos.</p>
<h3>As três partes</h3>
<div class="steps">
<div><b>Power BI Desktop</b><p>Programa gratuito para Windows. É onde você cria: conecta dados, trata, modela e desenha.</p></div>
<div><b>Serviço (app.powerbi.com)</b><p>Site onde se publica e compartilha. Permite atualização automática dos dados e painéis para a equipe.</p></div>
<div><b>Mobile</b><p>App para ver os painéis no celular.</p></div>
</div>
<h3>O fluxo</h3>
<ol class="flow"><li><b>Obter dados</b> (Excel, CSV, MySQL, SQL Server…)</li><li><b>Transformar</b> no Power Query (limpar)</li><li><b>Modelar</b> (relacionamentos e medidas)</li><li><b>Visualizar</b> (gráficos e filtros)</li><li><b>Publicar e compartilhar</b></li></ol>
<h3>Vocabulário</h3>
<ul><li><b>Relatório</b>: o arquivo com uma ou mais páginas de visuais (.pbix).</li>
<li><b>Visual</b>: cada gráfico, tabela ou cartão.</li>
<li><b>Dashboard</b>: no Serviço, um painel de uma página que junta visuais "fixados" de relatórios.</li>
<li><b>Conjunto de dados</b> (modelo semântico): os dados e o modelo por trás do relatório.</li></ul>
<h3>Todo gráfico é um GROUP BY</h3>
<p>Quando você arrasta "Fornecedor" e "Cabeças" para um gráfico de barras, o Power BI faz, por baixo, algo assim. Rode e clique em <b>Ver como gráfico</b>:</p>
<pre class="sql">SELECT f.nome, SUM(l.cabecas) AS cabecas
FROM lote l JOIN fornecedor f ON f.id = l.id_fornecedor
GROUP BY f.nome ORDER BY cabecas DESC;</pre>
`,
resumo:["Desktop cria; Serviço publica e compartilha; Mobile exibe.","Fluxo: obter → transformar → modelar → visualizar → publicar.","Um gráfico de barras é um GROUP BY desenhado."],
ex:[
 {quiz:true,q:"Onde você cria o relatório, tratando e modelando os dados?",opts:["Power BI Desktop","Power BI Mobile","No Excel"],ans:0,why:"O Desktop é a ferramenta de criação."},
 {quiz:true,q:"Para a diretoria ver o painel atualizado todo dia pelo navegador, você:",opts:["Manda o .pbix por e-mail","Publica no Serviço do Power BI e agenda a atualização","Tira print toda manhã"],ans:1,why:"O Serviço publica e atualiza."},
 {q:"Monte os dados de um gráfico de <b>cabeças por categoria</b>: categoria e total, do maior para o menor.",sol:"SELECT categoria, SUM(cabecas) AS total FROM lote GROUP BY categoria ORDER BY total DESC;",hint:"GROUP BY categoria ORDER BY total DESC"}
]},

{id:"powerbi-dados", modulo:"m7", titulo:"Power BI: obter e transformar dados", encontros:"Encontros 26 e 27", min:35,
objetivos:["Importar arquivos e conectar em bancos","Limpar dados no Power Query (ETL)","Montar o modelo com relacionamentos"],
html:`
<h3>Obter dados</h3>
<p>Na faixa Página Inicial → <b>Obter dados</b>:</p>
<ul><li><b>Arquivos</b>: Excel, Texto/CSV, pasta inteira (vários arquivos do mesmo formato), PDF.</li>
<li><b>Bancos relacionais</b>: SQL Server, MySQL (precisa instalar o conector), PostgreSQL, Oracle. Você informa servidor, banco, usuário e senha, e escolhe as tabelas ou escreve uma consulta SQL.</li>
<li><b>Importar</b> x <b>DirectQuery</b>: importar copia os dados para o arquivo (rápido, atualiza por agendamento); DirectQuery consulta o banco a cada clique (sempre atual, mais lento).</li></ul>
<div class="tip"><b>Pratique</b>Baixe os arquivos da pasta <code>dados/</code> deste site (<code>gado-*.csv</code> e <code>biblioteca-*.csv</code>) e importe no Power BI com Obter dados → Texto/CSV.</div>
<h3>Transformar: o Power Query</h3>
<p>Depois de escolher os dados, clique em <b>Transformar dados</b>. Abre o <b>Power Query</b>, onde se faz o <b>ETL</b> (Extrair, Transformar, Carregar). Cada passo fica gravado em "Etapas aplicadas" e se repete sozinho na próxima atualização. Os passos mais comuns:</p>
<ul><li>Promover a primeira linha a cabeçalho.</li><li>Ajustar o <b>tipo</b> de cada coluna (texto, número decimal, data). Erro de tipo é a causa nº 1 de soma errada.</li>
<li>Remover colunas e linhas em branco.</li><li><b>Substituir valores</b> escritos de jeitos diferentes.</li>
<li>Dividir coluna (ex.: "Barretos-SP" em cidade e UF).</li><li>Mesclar consultas (é um JOIN) e acrescentar consultas (empilhar, tipo UNION).</li></ul>
<h3>Dados sujos na prática</h3>
<p>Na base da biblioteca, o status foi digitado de dois jeitos: <code>DISPONIVEL</code> e <code>DISPONÍVEL</code>. Para o computador, são valores diferentes:</p>
<pre class="sql">SELECT status, COUNT(*) AS qtd FROM exemplar GROUP BY status;</pre>
<p>No Power Query você usaria "Substituir valores". No banco:</p>
<pre class="sql">UPDATE exemplar SET status = 'DISPONÍVEL' WHERE status = 'DISPONIVEL';
SELECT status, COUNT(*) AS qtd FROM exemplar GROUP BY status;</pre>
<p>Outros problemas na mesma base, para você reparar: a nacionalidade "Britanico" (sem acento, diferente de "Britânica") e o ano de O Alquimista (1888, quando o certo é 1988). Dados reais sempre têm coisas assim.</p>
<h3>Modelar: relacionamentos</h3>
<p>Na exibição de <b>Modelo</b>, o Power BI liga as tabelas, como no MER: arraste <code>fornecedor[id]</code> até <code>lote[id_fornecedor]</code>. O ideal é um <b>esquema estrela</b>: uma tabela <b>fato</b> no centro (os eventos, como <code>lote</code>) e tabelas <b>dimensão</b> em volta (quem, onde, quando: <code>fornecedor</code>, calendário).</p>
`,
resumo:["Obter dados de arquivos ou bancos; Importar x DirectQuery.","Power Query = ETL; cada passo fica gravado e se repete.","Corrija tipos e padronize valores antes de desenhar.","Modelo estrela: fato no centro, dimensões em volta."],
ex:[
 {quiz:true,q:"Em que etapa você corrige 'DISPONIVEL' e 'DISPONÍVEL' para ficarem iguais?",opts:["Visualizar","Transformar (Power Query)","Publicar"],ans:1,why:"Limpeza é no Power Query."},
 {quiz:true,q:"\"Mesclar consultas\" no Power Query equivale a qual comando SQL?",opts:["JOIN","GROUP BY","DELETE"],ans:0,why:"Mesclar junta duas tabelas por uma coluna em comum."},
 {q:"Na tabela <code>autor</code>, corrija a nacionalidade <code>Britanico</code> para <code>Britânica</code>.",sol:"UPDATE autor SET nacionalidade = 'Britânica' WHERE nacionalidade = 'Britanico';",check:"SELECT id, nacionalidade FROM autor ORDER BY id",hint:"UPDATE autor SET nacionalidade = ... WHERE nacionalidade = 'Britanico';"},
 {q:"Conte quantos autores há por <code>nacionalidade</code> (nacionalidade e quantidade), do maior para o menor, desempatando por nacionalidade.",sol:"SELECT nacionalidade, COUNT(*) AS qtd FROM autor GROUP BY nacionalidade ORDER BY qtd DESC, nacionalidade;",hint:"GROUP BY nacionalidade ORDER BY qtd DESC, nacionalidade"}
]},

{id:"powerbi-dashboard", modulo:"m7", titulo:"Power BI: visuais, DAX e dashboards", encontros:"Encontros 28 e 29", min:40,
objetivos:["Escolher o visual certo","Criar medidas simples em DAX","Montar um dashboard que responde perguntas"],
html:`
<h3>Escolhendo o visual</h3>
<div class="tbl"><table><tr><th>Pergunta</th><th>Visual</th></tr>
<tr><td>Quanto no total?</td><td><b>Cartão</b> (número grande)</td></tr>
<tr><td>Quem é maior?</td><td><b>Barras</b> (ordenadas)</td></tr>
<tr><td>Como evoluiu no tempo?</td><td><b>Linha</b> ou colunas por mês</td></tr>
<tr><td>Qual a participação de cada um?</td><td><b>Barras 100%</b> ou rosca (com poucas fatias)</td></tr>
<tr><td>Onde?</td><td><b>Mapa</b></td></tr>
<tr><td>Quero o detalhe</td><td><b>Tabela</b> ou <b>matriz</b></td></tr>
<tr><td>Quero filtrar</td><td><b>Segmentação de dados</b> (slicer)</td></tr></table></div>
<p>No Power BI, clicar num gráfico filtra os outros da página. Isso é a <b>interação</b>, e é o que torna o painel útil.</p>
<h3>DAX: as fórmulas do Power BI</h3>
<p>DAX parece fórmula de Excel. O mais importante é a <b>medida</b>: um cálculo que se ajusta a cada filtro.</p>
<pre class="nocopy">Total Cabeças = SUM(lote[cabecas])
Qtd Lotes = COUNTROWS(lote)
Preço Médio Arroba = AVERAGE(lote[preco_arroba])
Peso Total kg = SUMX(lote, lote[cabecas] * lote[peso_medio_kg])
Cabeças de Boi = CALCULATE([Total Cabeças], lote[categoria] = "Boi")</pre>
<p>Compare com o SQL: <code>SUM(lote[cabecas])</code> num cartão é <code>SELECT SUM(cabecas) FROM lote</code>; no gráfico por fornecedor, vira o GROUP BY automaticamente.</p>
<h3>Montando o dashboard</h3>
<p>Na prática do curso: "você trabalha numa distribuidora, recebe uma planilha de vendas, e o chefe quer ver tudo de forma clara e rápida". Um roteiro que funciona:</p>
<ol><li>Escreva <b>3 a 5 perguntas</b> que o painel precisa responder.</li>
<li>No topo, <b>cartões</b> com os números principais.</li>
<li>No meio, os gráficos que respondem às perguntas (barras, linha).</li>
<li>Do lado, <b>segmentações</b> (período, categoria, UF).</li>
<li>Embaixo, uma <b>tabela</b> de detalhe.</li>
<li>Título claro em cada visual, poucas cores, mesma cor para a mesma coisa.</li></ol>
<h3>Os números de um painel de compras de gado</h3>
<p>Rode cada consulta e veja o que seria cada visual:</p>
<pre class="sql">-- Cartões
SELECT COUNT(*) AS lotes, SUM(cabecas) AS cabecas,
       ROUND(AVG(preco_arroba), 2) AS preco_medio
FROM lote;</pre>
<pre class="sql">-- Linha: cabeças por mês
SELECT SUBSTR(data_compra, 1, 7) AS mes, SUM(cabecas) AS cabecas
FROM lote GROUP BY mes ORDER BY mes;</pre>
<pre class="sql">-- Barras: cabeças por UF
SELECT f.uf, SUM(l.cabecas) AS cabecas
FROM lote l JOIN fornecedor f ON f.id = l.id_fornecedor
GROUP BY f.uf ORDER BY cabecas DESC;</pre>
`,
resumo:["Cartão = total; barras = comparar; linha = tempo; slicer = filtrar.","Medida DAX: SUM, COUNTROWS, AVERAGE, CALCULATE.","Dashboard bom começa pelas perguntas, não pelos gráficos."],
ex:[
 {quiz:true,q:"Para mostrar a evolução das compras mês a mês, o melhor visual é:",opts:["Pizza","Linha","Cartão"],ans:1,why:"Tempo pede linha (ou colunas)."},
 {quiz:true,q:"Qual medida DAX soma a coluna cabecas da tabela lote?",opts:["SUM(lote[cabecas])","SELECT SUM(cabecas)","=SOMA(cabecas)"],ans:0,why:"Em DAX: SUM(tabela[coluna])."},
 {q:"Monte os dados de um gráfico de <b>cabeças por mês</b>: mês (<code>AAAA-MM</code>) e total, em ordem de mês.",sol:"SELECT SUBSTR(data_compra, 1, 7) AS mes, SUM(cabecas) FROM lote GROUP BY mes ORDER BY mes;",hint:"SUBSTR(data_compra, 1, 7) AS mes ... GROUP BY mes ORDER BY mes"},
 {q:"Monte os dados de um gráfico de <b>exemplares por categoria</b> de livro: nome da categoria e quantidade de exemplares, do maior para o menor, desempatando pelo nome.",sol:"SELECT c.nome, COUNT(*) AS qtd FROM exemplar e JOIN livro l ON l.id = e.id_livro JOIN categoria c ON c.id = l.id_categoria GROUP BY c.nome ORDER BY qtd DESC, c.nome;",hint:"exemplar → livro → categoria, GROUP BY c.nome."}
]},

/* ============================== M8 ============================== */
{id:"projeto", modulo:"m8", titulo:"Desafios da biblioteca e projeto final", encontros:"Encontro 30", min:60,
objetivos:["Resolver consultas completas sozinho","Planejar seu projeto final"],
html:`
<p>Hora de juntar tudo com a base que a professora deixou: <code>livro</code>, <code>autor</code>, <code>livro_autor</code> (N:N), <code>categoria</code>, <code>editora</code> e <code>exemplar</code>.</p>
${ER_BIBLIO}
<pre class="sql">SELECT * FROM livro;</pre>
<h3>O projeto final do curso</h3>
<p>Opcional, mas ótimo para o currículo. Escolha um tema e entregue:</p>
<ol><li><b>Regras de negócio</b>: o que o sistema precisa guardar e por quê.</li>
<li><b>Diagrama entidade-relacionamento</b> (brModelo).</li>
<li><b>Script de criação</b> das tabelas e de inserção de dados, no GitHub.</li>
<li><b>Dashboard</b> no Power BI, que é a base da apresentação.</li>
<li><b>Conclusões</b>: o que o painel mostrou? Ele facilitou a análise?</li></ol>
<div class="tip"><b>Sugestão</b>Faça com um tema do seu trabalho: fornecedores, lotes, GTAs, pesagens, abates. Você já entende o negócio, então pode focar na técnica. Veja a página Projeto para um roteiro passo a passo.</div>
`,
resumo:["Você já sabe modelar, criar, consultar, cruzar e visualizar.","Projeto = regras + MER + script + dashboard + conclusões."],
ex:[
 {q:"Liste <code>titulo</code> e <code>ano</code> de todos os livros, do mais antigo para o mais novo.",sol:"SELECT titulo, ano FROM livro ORDER BY ano;",hint:"ORDER BY ano"},
 {q:"Mostre o <code>titulo</code> de cada livro e o <code>nome</code> da sua categoria.",sol:"SELECT l.titulo, c.nome FROM livro l JOIN categoria c ON c.id = l.id_categoria;",hint:"JOIN categoria c ON c.id = l.id_categoria"},
 {q:"Mostre o <code>titulo</code> de cada livro e o <code>nome</code> do autor (passe pela tabela livro_autor).",sol:"SELECT l.titulo, a.nome FROM livro l JOIN livro_autor la ON la.id_livro = l.id JOIN autor a ON a.id = la.id_autor;",hint:"livro → livro_autor → autor."},
 {q:"Para cada livro, mostre o <code>titulo</code> e quantos exemplares existem, do que tem mais para o que tem menos (desempate pelo título).",sol:"SELECT l.titulo, COUNT(*) AS qtd FROM livro l JOIN exemplar e ON e.id_livro = l.id GROUP BY l.titulo ORDER BY qtd DESC, l.titulo;",hint:"JOIN exemplar, GROUP BY l.titulo, ORDER BY qtd DESC, l.titulo."},
 {q:"Quantos livros cada editora tem? Mostre o <code>nome</code> da editora e a quantidade, só das que têm 2 ou mais.",sol:"SELECT e.nome, COUNT(*) FROM livro l JOIN editora e ON e.id = l.id_editora GROUP BY e.nome HAVING COUNT(*) >= 2;",hint:"GROUP BY e.nome HAVING COUNT(*) >= 2"},
 {q:"Liste o <code>titulo</code> dos livros de autores de nacionalidade <code>Brasileira</code>.",sol:"SELECT l.titulo FROM livro l JOIN livro_autor la ON la.id_livro = l.id JOIN autor a ON a.id = la.id_autor WHERE a.nacionalidade = 'Brasileira';",hint:"Os mesmos JOINs do exercício 3 + WHERE."},
 {q:"Para cada livro, mostre o <code>titulo</code> e quantos exemplares estão <code>EMPRESTADO</code>, incluindo os que têm 0.",sol:"SELECT l.titulo, COUNT(e.codigo) FROM livro l LEFT JOIN exemplar e ON e.id_livro = l.id AND e.status = 'EMPRESTADO' GROUP BY l.titulo;",hint:"LEFT JOIN exemplar e ON e.id_livro = l.id AND e.status = 'EMPRESTADO', depois COUNT(e.codigo). A condição do status vai no ON, não no WHERE!"}
]}
];

/* ---------------- Glossário ---------------- */
window.GLOSSARIO = [
["ACID","Atomicidade, Consistência, Isolamento e Durabilidade: garantias das transações em bancos relacionais.","sgbd"],
["Agregação","Função que resume várias linhas num valor: COUNT, SUM, AVG, MIN, MAX.","agregacao"],
["ALTER TABLE","Comando DDL que muda a estrutura de uma tabela existente.","ddl"],
["API","Ponte pela qual um app conversa com o servidor e o banco.","dados"],
["AS (apelido)","Dá um nome a uma coluna ou tabela no resultado.","select"],
["Atributo","Característica de uma entidade; vira coluna.","mer"],
["BETWEEN","Filtro de faixa, incluindo as pontas: x BETWEEN 1 AND 10.","filtros"],
["brModelo","Ferramenta gratuita para desenhar modelos conceitual e lógico.","modelagem"],
["Cardinalidade","Quantos de cada lado num relacionamento: 1:1, 1:N, N:N.","mer"],
["Chave estrangeira (FK)","Coluna que aponta para a chave primária de outra tabela.","tabelas"],
["Chave primária (PK)","Coluna que identifica cada linha sem repetir.","tabelas"],
["COALESCE","Devolve o primeiro valor não nulo; usado para trocar NULL por 0.","outer-join"],
["Commit","No Git, salvar uma versão com comentário. No banco, confirmar uma transação.","ambiente"],
["CRUD","Create, Read, Update, Delete: as 4 operações básicas de um sistema.","dml"],
["Dashboard","Painel visual com os principais números e gráficos.","powerbi-dashboard"],
["DAX","Linguagem de fórmulas do Power BI.","powerbi-dashboard"],
["DCL","Comandos de permissão: GRANT, REVOKE.","dcl"],
["DDL","Comandos de estrutura: CREATE, ALTER, DROP.","ddl"],
["DirectQuery","Modo do Power BI que consulta o banco a cada interação.","powerbi-dados"],
["DISTINCT","Remove linhas repetidas do resultado.","filtros"],
["DML","Comandos que mexem nos dados: INSERT, UPDATE, DELETE.","dml"],
["DQL","Comando de consulta: SELECT.","select"],
["Entidade","Algo do negócio que vale guardar; vira tabela.","mer"],
["ETL","Extrair, Transformar, Carregar: o preparo dos dados.","powerbi-dados"],
["GROUP BY","Agrupa linhas para calcular um resumo por grupo.","agregacao"],
["HAVING","Filtro aplicado depois do GROUP BY.","agregacao"],
["IN","Filtro de lista: uf IN ('SP','MG').","filtros"],
["INNER JOIN","Junta tabelas mostrando só linhas com par dos dois lados.","inner-join"],
["LEFT JOIN","Junta tabelas mantendo todas as linhas da esquerda.","outer-join"],
["LIKE","Busca por padrão de texto com % e _.","filtros"],
["LIMIT / TOP","Pega só os primeiros resultados (MySQL / SQL Server).","select"],
["Medida","Cálculo DAX que se ajusta aos filtros do relatório.","powerbi-dashboard"],
["MER","Modelo Entidade-Relacionamento: o desenho do banco.","mer"],
["Non-equi join","JOIN cuja condição não é igualdade (BETWEEN, >, <).","outer-join"],
["Normalização","Organizar tabelas para que cada informação exista em um só lugar.","modelagem"],
["NoSQL","Bancos não relacionais: documento, chave-valor, colunar, grafo.","sgbd"],
["NULL","Ausência de valor. Testa-se com IS NULL.","filtros"],
["Power Query","Editor de transformação de dados do Power BI e do Excel.","powerbi-dados"],
["Registro","O mesmo que linha.","tabelas"],
["Relacionamento","Ligação entre entidades (ex.: fornecedor vende lote).","mer"],
["SGBD","Sistema Gerenciador de Banco de Dados: MySQL, SQL Server…","sgbd"],
["Segmentação (slicer)","Visual de filtro no Power BI.","powerbi-dashboard"],
["SQL","Structured Query Language: a língua dos bancos relacionais.","sgbd"],
["Subconsulta","SELECT dentro de outro SELECT.","subconsultas"],
["Tabela associativa","Tabela do meio que resolve um N:N.","mer"],
["Transação","Conjunto de operações que acontecem juntas ou não acontecem.","sgbd"],
["View","Consulta salva com nome, usada como tabela.","subconsultas"],
["WHERE","Filtro de linhas no SELECT, UPDATE e DELETE.","select"]
];

/* ---------------- Perguntas extras do simulado ---------------- */
window.SIMULADO_EXTRA = [
 {q:"Qual comando remove TODAS as linhas de lote?",opts:["DELETE FROM lote WHERE id = 1;","DELETE FROM lote;","DROP lote;"],ans:1,why:"DELETE sem WHERE apaga todas as linhas (a tabela continua existindo)."},
 {q:"Qual a diferença entre DELETE FROM t; e DROP TABLE t;?",opts:["Nenhuma","DELETE apaga as linhas; DROP apaga a tabela inteira","DROP apaga só a primeira linha"],ans:1,why:"DROP remove a estrutura também."},
 {q:"WHERE nome LIKE '%Rio%' encontra:",opts:["Nomes que começam com Rio","Nomes que têm Rio em qualquer posição","Só o nome exatamente 'Rio'"],ans:1,why:"% dos dois lados = qualquer posição."},
 {q:"Para filtrar grupos depois de um GROUP BY, use:",opts:["WHERE","HAVING","ORDER BY"],ans:1,why:"HAVING filtra grupos."},
 {q:"SELECT COUNT(*) FROM lote; devolve:",opts:["A soma das cabeças","O número de linhas da tabela lote","A lista de lotes"],ans:1,why:"COUNT(*) conta linhas."},
 {q:"Qual JOIN mostra todos os fornecedores, mesmo os que não venderam?",opts:["fornecedor INNER JOIN lote","fornecedor LEFT JOIN lote","lote INNER JOIN fornecedor"],ans:1,why:"LEFT JOIN com fornecedor à esquerda."},
 {q:"Qual tipo é melhor para o preço da arroba?",opts:["INT","DECIMAL(7,2)","VARCHAR(10)"],ans:1,why:"Valores com centavos: DECIMAL."},
 {q:"Qual destes comandos é DQL?",opts:["SELECT","INSERT","GRANT"],ans:0,why:"DQL é a consulta: SELECT."},
 {q:"Qual é a forma certa de testar vazio?",opts:["cidade = NULL","cidade IS NULL","cidade = ''"],ans:1,why:"NULL só com IS NULL."},
 {q:"No Power BI, onde se cria o relacionamento entre fornecedor e lote?",opts:["Na exibição de Modelo","No Serviço","No visual de mapa"],ans:0,why:"Relacionamentos ficam na exibição de Modelo."}
];

/* ======================================================================
   TRILHA: ordem das aulas, do mais fácil ao mais difícil.
   Para mudar a ordem, mude a lista "aulas" de cada módulo abaixo.
   Também define o aquecimento (1º exercício, bem fácil) e quais exercícios
   são "desafio" (opcionais: não contam para concluir a aula).
   ====================================================================== */
(function () {
  const TRILHA = [
    {id:"m1", nome:"Primeiros passos", nivel:"Básico", desc:"O que é um banco de dados e como fazer as primeiras consultas.", aulas:["dados","tabelas","select","filtros"]},
    {id:"m2", nome:"Mexendo nos dados", nivel:"Básico", desc:"Cadastrar, alterar, apagar, criar tabelas e transformar valores.", aulas:["dml","ddl","funcoes"]},
    {id:"m3", nome:"Resumir e relacionar", nivel:"Intermediário", desc:"Totais por grupo, o desenho do banco e os JOINs.", aulas:["agregacao","mer","inner-join","outer-join"]},
    {id:"m4", nome:"Projetar e instalar", nivel:"Intermediário", desc:"Normalização, tipos de banco e o MySQL de verdade.", aulas:["modelagem","sgbd","ambiente"]},
    {id:"m5", nome:"No trabalho", nivel:"Intermediário", desc:"Permissões e o SQL Server das empresas.", aulas:["dcl","sqlserver"]},
    {id:"m6", nome:"Power BI", nivel:"Intermediário", desc:"Do banco ao dashboard.", aulas:["powerbi-intro","powerbi-dados","powerbi-dashboard"]},
    {id:"m7", nome:"Avançado e projeto final", nivel:"Avançado", desc:"Subconsultas, views e o projeto que junta tudo.", aulas:["subconsultas","projeto"]}
  ];
  const AQUECIMENTO = {
    "dados":{quiz:true,q:"Qual destes é só um <b>dado</b> (sem contexto)?",opts:["Barretos","O lote de Barretos pesou 540 kg em média","Os bois de Barretos chegam mais pesados"],ans:0,why:"Uma palavra solta, sem dizer do que se trata, é um dado."},
    "tabelas":{q:"Copie e rode: <code>SELECT * FROM fornecedor;</code>",sol:"SELECT * FROM fornecedor;",hint:"É só digitar exatamente o comando do enunciado e clicar em Verificar."},
    "select":{q:"Mostre só a coluna <code>nome</code> da tabela <code>fornecedor</code>.",sol:"SELECT nome FROM fornecedor;",hint:"Troque o * pelo nome da coluna: SELECT nome FROM fornecedor;"},
    "filtros":{q:"Liste os fornecedores de Minas Gerais (<code>uf = 'MG'</code>).",sol:"SELECT * FROM fornecedor WHERE uf = 'MG';",hint:"SELECT * FROM fornecedor WHERE uf = 'MG';"},
    "dml":{q:"Cadastre na tabela <code>categoria</code> a categoria de <code>id</code> 14 e <code>nome</code> <code>Poesia</code>.",sol:"INSERT INTO categoria (id, nome) VALUES (14, 'Poesia');",check:"SELECT id, nome FROM categoria ORDER BY id",hint:"INSERT INTO categoria (id, nome) VALUES (14, 'Poesia');"},
    "ddl":{q:"Crie uma tabela <code>teste</code> com uma única coluna: <code>id</code>, inteiro, chave primária.",sol:"CREATE TABLE teste (id INT PRIMARY KEY);",check:"SELECT name, pk FROM pragma_table_info('teste') ORDER BY name",hint:"CREATE TABLE teste (id INT PRIMARY KEY);"},
    "funcoes":{q:"Mostre a <code>cidade</code> de cada fornecedor em letras minúsculas.",sol:"SELECT LOWER(cidade) FROM fornecedor;",hint:"SELECT LOWER(cidade) FROM fornecedor;"},
    "agregacao":{q:"Quantos fornecedores existem? Use <code>COUNT(*)</code>.",sol:"SELECT COUNT(*) FROM fornecedor;",hint:"SELECT COUNT(*) FROM fornecedor;"},
    "mer":{quiz:true,q:"No banco de dados, cada <b>entidade</b> do MER vira:",opts:["Uma tabela","Uma linha","Um banco inteiro"],ans:0,why:"Entidade vira tabela; atributo vira coluna."},
    "inner-join":{q:"Digite e rode o primeiro exemplo da aula: o <code>nome</code> do fornecedor, o <code>id</code> do lote e as <code>cabecas</code>.",sol:"SELECT f.nome, l.id, l.cabecas FROM lote l INNER JOIN fornecedor f ON f.id = l.id_fornecedor;",hint:"Copie o primeiro exemplo da aula, digitando."},
    "outer-join":{q:"Mostre o <code>id</code> de todos os lotes e o <code>numero</code> da GTA, inclusive os lotes sem GTA.",sol:"SELECT l.id, g.numero FROM lote l LEFT JOIN gta g ON g.id_lote = l.id;",hint:"FROM lote l LEFT JOIN gta g ON g.id_lote = l.id"},
    "modelagem":{quiz:true,q:"Normalizar um banco serve para:",opts:["Não repetir a mesma informação em vários lugares","Deixar as tabelas mais bonitas","Apagar dados antigos"],ans:0,why:"Cada informação num lugar só."},
    "sgbd":{quiz:true,q:"Qual destes é um SGBD?",opts:["MySQL","Excel","Windows"],ans:0,why:"MySQL é um sistema gerenciador de banco de dados."},
    "ambiente":{quiz:true,q:"O MySQL Workbench serve para:",opts:["Escrever e rodar SQL num programa visual","Desenhar gráficos","Guardar arquivos na nuvem"],ans:0,why:"É o editor visual do MySQL."},
    "dcl":{quiz:true,q:"O comando GRANT serve para:",opts:["Dar uma permissão","Apagar uma tabela","Criar um banco"],ans:0,why:"GRANT dá; REVOKE tira."},
    "sqlserver":{quiz:true,q:"MySQL e SQL Server usam a mesma linguagem básica?",opts:["Sim, o SQL, com pequenas diferenças","Não, são totalmente diferentes"],ans:0,why:"São dialetos do mesmo SQL."},
    "powerbi-intro":{quiz:true,q:"O Power BI serve principalmente para:",opts:["Criar painéis e gráficos a partir de dados","Guardar dados no lugar do banco","Editar fotos"],ans:0,why:"Ele lê dados e desenha painéis."},
    "powerbi-dados":{quiz:true,q:"ETL significa:",opts:["Extrair, Transformar, Carregar","Editar, Testar, Lançar","Exportar Tabela Local"],ans:0,why:"É o preparo dos dados."},
    "powerbi-dashboard":{quiz:true,q:"Para mostrar um número de destaque, como o total de cabeças, use o visual:",opts:["Cartão","Mapa","Matriz"],ans:0,why:"Cartão = um número grande."},
    "subconsultas":{q:"Qual é o preço médio da arroba? (Esta consulta, sozinha, é a subconsulta do primeiro exemplo.)",sol:"SELECT AVG(preco_arroba) FROM lote;",hint:"SELECT AVG(preco_arroba) FROM lote;"},
    "projeto":{q:"Quantos livros existem na biblioteca?",sol:"SELECT COUNT(*) FROM livro;",hint:"SELECT COUNT(*) FROM livro;"}
  };
  /* índices (na lista original de cada aula) dos exercícios de desafio */
  const DESAFIOS = {"ddl":[2],"outer-join":[2],"subconsultas":[2],"powerbi-dashboard":[3],"projeto":[5,6]};
  const NIVEL_AULA = {"subconsultas":"Avançado","projeto":"Avançado","powerbi-dashboard":"Avançado","outer-join":"Intermediário"};

  const byId = {};
  window.AULAS.forEach(a => byId[a.id] = a);
  const ordem = [];
  TRILHA.forEach(m => m.aulas.forEach(id => {
    const a = byId[id];
    if (!a) return;
    a.modulo = m.id;
    a.nivel = NIVEL_AULA[id] || m.nivel;
    (DESAFIOS[id] || []).forEach(i => { if (a.ex[i]) a.ex[i].desafio = true; });
    if (AQUECIMENTO[id]) a.ex.unshift(Object.assign({aquecimento:true}, AQUECIMENTO[id]));
    ordem.push(a);
  }));
  window.AULAS = ordem;
  window.MODULOS = TRILHA.map(m => ({id:m.id, nome:m.nome, nivel:m.nivel, desc:m.desc}));
})();

/* Bases de treino carregadas no laboratório.
   - Gado (fornecedor, lote, gta, faixa_peso): dados fictícios criados para os exemplos.
   - Biblioteca (livro, autor, ...): base de prática do curso "Aplicação de Banco de Dados". */
window.SEED_SQL = `
CREATE TABLE fornecedor (id INTEGER PRIMARY KEY, nome VARCHAR(100) NOT NULL, cidade VARCHAR(60), uf CHAR(2));
INSERT INTO fornecedor VALUES
(1,'Fazenda Boa Vista','Barretos','SP'),(2,'Fazenda Santa Rita','Colina','SP'),(3,'Agropecuária Rio Pardo','Guaíra','SP'),
(4,'Fazenda Três Irmãos','Frutal','MG'),(5,'Sítio São José','Bebedouro','SP'),(6,'Fazenda Água Limpa','Rio Verde','GO');

CREATE TABLE lote (id INTEGER PRIMARY KEY, id_fornecedor INT NOT NULL, data_compra DATE NOT NULL, categoria VARCHAR(20),
  cabecas INT, peso_medio_kg DECIMAL(6,1), preco_arroba DECIMAL(7,2),
  FOREIGN KEY (id_fornecedor) REFERENCES fornecedor(id));
INSERT INTO lote VALUES
(1,1,'2026-09-02','Boi',40,540,312.50),(2,2,'2026-09-05','Novilha',25,390,298.00),(3,1,'2026-09-12','Boi',60,555,315.00),
(4,3,'2026-09-20','Vaca',30,450,280.00),(5,4,'2026-10-01','Boi',45,520,309.00),(6,2,'2026-10-08','Boi',35,530,318.00),
(7,6,'2026-10-15','Novilha',50,380,301.00),(8,4,'2026-10-22','Vaca',20,470,284.50),(9,1,'2026-11-03','Boi',55,548,320.00),
(10,3,'2026-11-10','Novilha',28,400,305.00);

CREATE TABLE gta (id INTEGER PRIMARY KEY, id_lote INT NOT NULL, numero VARCHAR(20), emissao DATE,
  FOREIGN KEY (id_lote) REFERENCES lote(id));
INSERT INTO gta VALUES (1,1,'SP-458201','2026-09-01'),(2,2,'SP-458377','2026-09-04'),(3,3,'SP-459012','2026-09-11'),
(4,4,'SP-459540','2026-09-19'),(5,5,'MG-120334','2026-09-30'),(6,7,'GO-778120','2026-10-14'),(7,8,'MG-121090','2026-10-21'),
(8,9,'SP-461775','2026-11-02');

CREATE TABLE faixa_peso (id INTEGER PRIMARY KEY, nome VARCHAR(20), peso_min DECIMAL(6,1), peso_max DECIMAL(6,1));
INSERT INTO faixa_peso VALUES (1,'Leve',0,419.9),(2,'Médio',420,499.9),(3,'Pesado',500,9999);

CREATE TABLE categoria (id INTEGER PRIMARY KEY, nome VARCHAR(40));
INSERT INTO categoria VALUES (1,'Romance'),(2,'Ficção Científica'),(3,'Fantasia'),(4,'Realismo Fantástico'),(5,'Infantil'),
(6,'História'),(7,'Suspense'),(8,'Terror'),(9,'Autoajuda'),(10,'Sociologia'),(11,'Estratégia'),(12,'Aventura'),(13,'Romance Policial');

CREATE TABLE editora (id INTEGER PRIMARY KEY, nome VARCHAR(60), contato VARCHAR(80));
INSERT INTO editora VALUES (1,'Companhia das Letras','contato@companhiadasletras.com.br'),(2,'Martins Fontes','sac@martinsfontes.com.br'),
(3,'Record','editorial@record.com.br'),(4,'HarperCollins','suporte@harpercollins.com.br'),(5,'L&PM','info@lpm.com.br'),
(6,'Arqueiro','contato@editoraarqueiro.com.br'),(7,'Globo Livros','sac@globolivros.com.br'),(8,'DarkSide','sac@darkside.com.br'),
(9,'Suma','suporte@suma.com.br'),(10,'Civilização Brasileira','suporte@civilizacao.com.br'),(11,'Lafonte','contato@lafonte.com.br'),
(12,'Paulus','editorial@paulus.com.br');

CREATE TABLE autor (id INTEGER PRIMARY KEY, nome VARCHAR(80), nacionalidade VARCHAR(30));
INSERT INTO autor VALUES (1,'Machado de Assis','Brasileira'),(2,'George Orwell','Britânica'),(3,'J.R.R. Tolkien','Britanico'),
(4,'Gabriel Garcia Marquez','Colombiana'),(5,'Antoine de Saint-Exupéry','Francesa'),(6,'Yuval Noah Harari','Israelense'),
(7,'Dan Brown','Americana'),(8,'Cheryl Carlesimo','Americana'),(9,'Paula Hawkins','Britânica'),(10,'Aldous Huxley','Britânica'),
(11,'Mary Shelley','Britânica'),(12,'Bram Stoker','Irlandesa'),(13,'Stephen King','Americana'),(14,'Paulo Coelho','Brasileira'),
(15,'Karl Marx','Alemã'),(16,'Sun Tzu','Chinesa'),(17,'Herman Melville','Americana'),(18,'Arthur Conan Doyle','Britânica');

CREATE TABLE livro (id INTEGER PRIMARY KEY, titulo VARCHAR(100), isbn VARCHAR(13), ano INT, id_categoria INT, id_editora INT,
  FOREIGN KEY (id_categoria) REFERENCES categoria(id), FOREIGN KEY (id_editora) REFERENCES editora(id));
INSERT INTO livro VALUES (1,'Dom Casmurro','9788535914849',1899,1,1),(2,'1984','9788535914840',1949,2,1),
(3,'O Senhor dos Anéis','9788578270698',1954,3,2),(4,'Cem Anos de Solidão','9788501012074',1967,4,3),
(5,'O Pequeno Príncipe','9788522031436',1943,5,4),(6,'Sapiens','9788525434616',2011,6,5),(7,'O Código Da Vinci','9788575420959',2003,7,6),
(8,'A Garota no Trem','9788525060372',2015,7,7),(9,'Admirável Mundo Novo','9788525052216',1932,2,7),(10,'Frankenstein','9788542813524',1818,8,8),
(11,'Drácula','9788569212034',1897,8,8),(12,'O Iluminado','9788539306022',1977,8,9),(13,'O Alquimista','9788575427583',1888,9,6),
(14,'O Capital','9788520006238',1867,10,10),(15,'A Arte da Guerra','9788572327435',-500,11,11),(16,'Moby Dick','9788572327503',1851,12,11),
(17,'Sherlock Holmes: Um Estudo em Vermelho','9788534931212',1887,13,12);

CREATE TABLE livro_autor (id_livro INT, id_autor INT, PRIMARY KEY (id_livro, id_autor));
INSERT INTO livro_autor VALUES (1,1),(2,2),(3,3),(4,4),(5,5),(6,6),(7,7),(7,8),(8,9),(9,10),(10,11),(11,12),(12,13),(13,14),(14,15),(15,16),(16,17),(17,18);

CREATE TABLE exemplar (codigo INTEGER PRIMARY KEY, status VARCHAR(20), id_livro INT, FOREIGN KEY (id_livro) REFERENCES livro(id));
INSERT INTO exemplar VALUES (1,'DISPONIVEL',1),(2,'DISPONIVEL',1),(3,'EMPRESTADO',1),(4,'DISPONÍVEL',2),(5,'EMPRESTADO',2),
(6,'DISPONÍVEL',2),(7,'DISPONÍVEL',2),(8,'MANUTENÇÃO',2),(9,'DISPONÍVEL',3),(10,'DISPONÍVEL',3),(11,'EMPRESTADO',3),(12,'DISPONÍVEL',3),
(13,'DISPONIVEL',3),(14,'DISPONÍVEL',4),(15,'EMPRESTADO',4),(16,'DISPONÍVEL',4),(17,'DISPONÍVEL',4),(18,'DISPONÍVEL',5),(19,'DISPONÍVEL',5),
(20,'EMPRESTADO',5),(21,'DISPONÍVEL',5),(22,'DISPONÍVEL',6),(23,'EMPRESTADO',6),(24,'DISPONIVEL',6),(25,'DISPONÍVEL',7),(26,'EMPRESTADO',7),
(27,'DISPONÍVEL',7),(28,'DISPONÍVEL',8),(29,'DISPONÍVEL',8),(30,'DISPONÍVEL',9),(31,'EMPRESTADO',9),(32,'DISPONÍVEL',10),(33,'DISPONÍVEL',10),
(34,'DISPONÍVEL',11),(35,'EMPRESTADO',11),(36,'DISPONÍVEL',12),(37,'DISPONÍVEL',12),(38,'DISPONÍVEL',13),(39,'DISPONÍVEL',14),
(40,'DISPONÍVEL',15),(41,'DISPONÍVEL',16),(42,'DISPONÍVEL',17);
`;

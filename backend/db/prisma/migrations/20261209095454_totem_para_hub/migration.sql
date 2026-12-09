-- o tipo de página "Totem" passa a se chamar "Geral"
-- e o título da homepage deixa de falar em totem
-- só troca valores, a estrutura das tabelas não muda, então é de boa rodar de novo

UPDATE `paginas`
SET `tipoPagina` = 'Geral'
WHERE `tipoPagina` = 'Totem';

UPDATE `paginas`
SET `nomePagina` = 'Bem-vindo ao hub de informações do SENAI Mariano Ferraz!'
WHERE `slug` = 'homepage'
  AND `nomePagina` = 'Bem-vindo ao totem do SENAI Mariano Ferraz!';

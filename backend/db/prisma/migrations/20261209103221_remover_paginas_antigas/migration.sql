-- remove as páginas antigas do banco para usar as rotas fixas do frontend
DELETE FROM `paginas`
WHERE `slug` IN ('sobre', 'sobre-senai-mariano-ferraz', 'horario-aulas', 'mapa');
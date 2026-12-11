/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */

exports.up = async function(knex) {
  await knex.schema.createTable('incidents', (table) => {
    table.increments('id').primary();
    table.integer('equipement_id').notNullable().references('id').inTable('equipements').onDelete('RESTRICT');
    table.string('titre', 150).notNullable();
    table.string('description').notNullable();
    table.string('categorie', 50).notNullable();
    table.string('priorite', 45).notNullable();
    table.string('status', 50).notNullable();
    table.string('localisation', 100).notNullable();
    table.integer('equipement_id').notNullable().references('id').inTable('equipements').onDelete('RESTRICT');
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('incidents')
};

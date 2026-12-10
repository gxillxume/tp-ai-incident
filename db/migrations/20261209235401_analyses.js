/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function(knex) {
  await knex.schema.createTable('analyses_technicien', (table) => {
    table.increments('id').primary();
    table.integer('id_incident').notNullable().references('id').inTable('incidents').onDelete('CASCADE');
    table.string('categorie', 50).notNullable();
    table.string('priorite', 45).notNullable();
    table.text('justification').notNullable();
    table.text('contexte').notNullable();
    table.timestamp('creer_a').notNullable().defaultTo(knex.fn.now());
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function(knex) {
    await knex.schema.dropTableIfExists('analyses_technicien');
};

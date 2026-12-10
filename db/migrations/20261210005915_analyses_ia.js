/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function(knex) {
  await knex.schema.createTable('analyses_ia', (table) => {
    table.increments('id').primary();
    table.integer('id_analyses_technicien').notNullable().references('id').inTable('analyses_technicien').onDelete('CASCADE');
    table.integer('id_technicien').notNullable();
    table.timestamp('date_analyse').notNullable().defaultTo(knex.fn.now());
    table.string('categorie_ia', 50).notNullable();
    table.string('priorite_ia', 45).notNullable();
    table.text('causes_ia').notNullable();
    table.text('verification_ia').notNullable();
    table.text('justification_ia').notNullable();
    table.string('categorie_finale', 50).nullable();
    table.string('priorite_finale', 45).nullable();
    table.text('justification_finale').nullable();
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function(knex) {
    await knex.schema.dropTableIfExists('analyses_ia');
};

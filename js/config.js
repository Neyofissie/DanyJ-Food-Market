/* DanyJ Food Market — connection to the live database (Supabase project "danyj-food-market").
 * The URL and publishable key are meant to be public: they only let the browser ask the database,
 * and the database's row-level security decides what each signed-in person may read or change.
 * Never put a secret / service_role key here.
 * To run the shop as a one-browser preview with no database, set supabaseUrl to "".
 */
window.DANYJ_CONFIG = {
  supabaseUrl: "https://pdhbpepozjbqzyqduyen.supabase.co",
  supabaseKey: "sb_publishable_lUYLOdvPvSTCZYLZnE81XQ_EUb2pqju",
};

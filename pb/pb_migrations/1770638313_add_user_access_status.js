/// <reference path="../pb_data/types.d.ts" />
migrate(
  (app) => {
    const collection = app.findCollectionByNameOrId("pbc_2479493917"); // user_access

    // Add status field
    collection.fields.addAt(
      7,
      new Field({
        hidden: false,
        id: "select_status",
        maxSelect: 1,
        name: "status",
        presentable: false,
        required: true,
        system: false,
        type: "select",
        values: ["active", "deleted", "locked"],
      }),
    );

    // First save the collection to add the field
    app.save(collection);

    // Then update existing records to have 'active' status
    const records = app.findRecordsByFilter("user_access", "id != ''");
    records.forEach((record) => {
      record.set("status", "active");
      app.save(record);
    });

    return null;
  },
  (app) => {
    // Rollback - remove status field
    const collection = app.findCollectionByNameOrId("pbc_2479493917");
    collection.fields.removeById("select_status");
    return app.save(collection);
  },
);

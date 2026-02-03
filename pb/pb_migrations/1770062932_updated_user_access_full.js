/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_3857346920")

  // update collection data
  unmarshal({
    "viewQuery": "select \n  user_access.id as id,\n  user_access.approved,\n  user_access.created,\n  user_access.`rejectionReason`,\n  user_access.user,\n  users.verified\n  from user_access\nleft join users on users.id = user_access.user"
  }, collection)

  // remove field
  collection.fields.removeById("_clone_3a7y")

  // remove field
  collection.fields.removeById("_clone_SzBS")

  // remove field
  collection.fields.removeById("_clone_t5qA")

  // remove field
  collection.fields.removeById("_clone_0dyM")

  // remove field
  collection.fields.removeById("_clone_6q1b")

  // add field
  collection.fields.addAt(1, new Field({
    "hidden": false,
    "id": "_clone_r21w",
    "name": "approved",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "bool"
  }))

  // add field
  collection.fields.addAt(2, new Field({
    "hidden": false,
    "id": "_clone_apQX",
    "name": "created",
    "onCreate": true,
    "onUpdate": false,
    "presentable": false,
    "system": false,
    "type": "autodate"
  }))

  // add field
  collection.fields.addAt(3, new Field({
    "autogeneratePattern": "",
    "hidden": false,
    "id": "_clone_rZx2",
    "max": 0,
    "min": 0,
    "name": "rejectionReason",
    "pattern": "",
    "presentable": false,
    "primaryKey": false,
    "required": false,
    "system": false,
    "type": "text"
  }))

  // add field
  collection.fields.addAt(4, new Field({
    "cascadeDelete": false,
    "collectionId": "_pb_users_auth_",
    "hidden": false,
    "id": "_clone_mnSZ",
    "maxSelect": 1,
    "minSelect": 0,
    "name": "user",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "relation"
  }))

  // add field
  collection.fields.addAt(5, new Field({
    "hidden": false,
    "id": "_clone_DsTS",
    "name": "verified",
    "presentable": false,
    "required": false,
    "system": true,
    "type": "bool"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_3857346920")

  // update collection data
  unmarshal({
    "viewQuery": "select \n  user_access.id as id,\n  user_access.approved,\n  user_access.created,\n  user_access.`rejectionReason`,\n  user_access.user,\n  users.verified\n  from user_access\nleft join users on users.email = user_access.user"
  }, collection)

  // add field
  collection.fields.addAt(1, new Field({
    "hidden": false,
    "id": "_clone_3a7y",
    "name": "approved",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "bool"
  }))

  // add field
  collection.fields.addAt(2, new Field({
    "hidden": false,
    "id": "_clone_SzBS",
    "name": "created",
    "onCreate": true,
    "onUpdate": false,
    "presentable": false,
    "system": false,
    "type": "autodate"
  }))

  // add field
  collection.fields.addAt(3, new Field({
    "autogeneratePattern": "",
    "hidden": false,
    "id": "_clone_t5qA",
    "max": 0,
    "min": 0,
    "name": "rejectionReason",
    "pattern": "",
    "presentable": false,
    "primaryKey": false,
    "required": false,
    "system": false,
    "type": "text"
  }))

  // add field
  collection.fields.addAt(4, new Field({
    "cascadeDelete": false,
    "collectionId": "_pb_users_auth_",
    "hidden": false,
    "id": "_clone_0dyM",
    "maxSelect": 1,
    "minSelect": 0,
    "name": "user",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "relation"
  }))

  // add field
  collection.fields.addAt(5, new Field({
    "hidden": false,
    "id": "_clone_6q1b",
    "name": "verified",
    "presentable": false,
    "required": false,
    "system": true,
    "type": "bool"
  }))

  // remove field
  collection.fields.removeById("_clone_r21w")

  // remove field
  collection.fields.removeById("_clone_apQX")

  // remove field
  collection.fields.removeById("_clone_rZx2")

  // remove field
  collection.fields.removeById("_clone_mnSZ")

  // remove field
  collection.fields.removeById("_clone_DsTS")

  return app.save(collection)
})

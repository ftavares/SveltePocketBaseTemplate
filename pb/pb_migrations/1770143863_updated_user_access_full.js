/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_3857346920")

  // update collection data
  unmarshal({
    "viewQuery": "select \n  user_access.id as id,\n  user_access.approved,\n  user_access.`approvedAt`,\n  user_access.`approvedBy`,\n  user_access.created,\n  user_access.role,\n  user_access.`rejectionReason`,\n  users.email,\n  users.verified,\n  users.id as userId\n  from user_access\nleft join users on users.id = user_access.user"
  }, collection)

  // remove field
  collection.fields.removeById("_clone_2u4e")

  // remove field
  collection.fields.removeById("_clone_b5Pa")

  // remove field
  collection.fields.removeById("_clone_fg3m")

  // remove field
  collection.fields.removeById("_clone_3r6e")

  // remove field
  collection.fields.removeById("_clone_GZjA")

  // remove field
  collection.fields.removeById("_clone_DNJO")

  // remove field
  collection.fields.removeById("_clone_Rsrg")

  // remove field
  collection.fields.removeById("_clone_5U2a")

  // add field
  collection.fields.addAt(1, new Field({
    "hidden": false,
    "id": "_clone_Zsok",
    "name": "approved",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "bool"
  }))

  // add field
  collection.fields.addAt(2, new Field({
    "hidden": false,
    "id": "_clone_QzSS",
    "max": "",
    "min": "",
    "name": "approvedAt",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "date"
  }))

  // add field
  collection.fields.addAt(3, new Field({
    "cascadeDelete": false,
    "collectionId": "_pb_users_auth_",
    "hidden": false,
    "id": "_clone_DLvU",
    "maxSelect": 1,
    "minSelect": 0,
    "name": "approvedBy",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "relation"
  }))

  // add field
  collection.fields.addAt(4, new Field({
    "hidden": false,
    "id": "_clone_GUGS",
    "name": "created",
    "onCreate": true,
    "onUpdate": false,
    "presentable": false,
    "system": false,
    "type": "autodate"
  }))

  // add field
  collection.fields.addAt(5, new Field({
    "hidden": false,
    "id": "_clone_eKCy",
    "maxSelect": 2,
    "name": "role",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "select",
    "values": [
      "user",
      "admin"
    ]
  }))

  // add field
  collection.fields.addAt(6, new Field({
    "autogeneratePattern": "",
    "hidden": false,
    "id": "_clone_ph6a",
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
  collection.fields.addAt(7, new Field({
    "exceptDomains": null,
    "hidden": false,
    "id": "_clone_J16P",
    "name": "email",
    "onlyDomains": null,
    "presentable": false,
    "required": true,
    "system": true,
    "type": "email"
  }))

  // add field
  collection.fields.addAt(8, new Field({
    "hidden": false,
    "id": "_clone_cRHQ",
    "name": "verified",
    "presentable": false,
    "required": false,
    "system": true,
    "type": "bool"
  }))

  // add field
  collection.fields.addAt(9, new Field({
    "cascadeDelete": false,
    "collectionId": "_pb_users_auth_",
    "hidden": false,
    "id": "relation1689669068",
    "maxSelect": 1,
    "minSelect": 0,
    "name": "userId",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "relation"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_3857346920")

  // update collection data
  unmarshal({
    "viewQuery": "select \n  user_access.id as id,\n  user_access.approved,\n  user_access.`approvedAt`,\n  user_access.`approvedBy`,\n  user_access.created,\n  user_access.role,\n  user_access.`rejectionReason`,\n  users.email,\n  users.verified\n  from user_access\nleft join users on users.id = user_access.user"
  }, collection)

  // add field
  collection.fields.addAt(1, new Field({
    "hidden": false,
    "id": "_clone_2u4e",
    "name": "approved",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "bool"
  }))

  // add field
  collection.fields.addAt(2, new Field({
    "hidden": false,
    "id": "_clone_b5Pa",
    "max": "",
    "min": "",
    "name": "approvedAt",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "date"
  }))

  // add field
  collection.fields.addAt(3, new Field({
    "cascadeDelete": false,
    "collectionId": "_pb_users_auth_",
    "hidden": false,
    "id": "_clone_fg3m",
    "maxSelect": 1,
    "minSelect": 0,
    "name": "approvedBy",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "relation"
  }))

  // add field
  collection.fields.addAt(4, new Field({
    "hidden": false,
    "id": "_clone_3r6e",
    "name": "created",
    "onCreate": true,
    "onUpdate": false,
    "presentable": false,
    "system": false,
    "type": "autodate"
  }))

  // add field
  collection.fields.addAt(5, new Field({
    "hidden": false,
    "id": "_clone_GZjA",
    "maxSelect": 2,
    "name": "role",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "select",
    "values": [
      "user",
      "admin"
    ]
  }))

  // add field
  collection.fields.addAt(6, new Field({
    "autogeneratePattern": "",
    "hidden": false,
    "id": "_clone_DNJO",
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
  collection.fields.addAt(7, new Field({
    "exceptDomains": null,
    "hidden": false,
    "id": "_clone_Rsrg",
    "name": "email",
    "onlyDomains": null,
    "presentable": false,
    "required": true,
    "system": true,
    "type": "email"
  }))

  // add field
  collection.fields.addAt(8, new Field({
    "hidden": false,
    "id": "_clone_5U2a",
    "name": "verified",
    "presentable": false,
    "required": false,
    "system": true,
    "type": "bool"
  }))

  // remove field
  collection.fields.removeById("_clone_Zsok")

  // remove field
  collection.fields.removeById("_clone_QzSS")

  // remove field
  collection.fields.removeById("_clone_DLvU")

  // remove field
  collection.fields.removeById("_clone_GUGS")

  // remove field
  collection.fields.removeById("_clone_eKCy")

  // remove field
  collection.fields.removeById("_clone_ph6a")

  // remove field
  collection.fields.removeById("_clone_J16P")

  // remove field
  collection.fields.removeById("_clone_cRHQ")

  // remove field
  collection.fields.removeById("relation1689669068")

  return app.save(collection)
})

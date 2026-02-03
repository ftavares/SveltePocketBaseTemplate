/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_3857346920")

  // update collection data
  unmarshal({
    "viewQuery": "select \n  user_access.id as id,\n  user_access.approved,\n  user_access.`approvedAt`,\n  user_access.`approvedBy`,\n  user_access.created,\n  user_access.role,\n  user_access.`rejectionReason`,\n  users.email,\n  users.id as userId,\n  users.verified\n  from user_access\nleft join users on users.id = user_access.user"
  }, collection)

  // remove field
  collection.fields.removeById("_clone_aztt")

  // remove field
  collection.fields.removeById("_clone_WKc7")

  // remove field
  collection.fields.removeById("_clone_JOqJ")

  // remove field
  collection.fields.removeById("_clone_QiTC")

  // remove field
  collection.fields.removeById("_clone_vpnQ")

  // remove field
  collection.fields.removeById("_clone_zjzl")

  // remove field
  collection.fields.removeById("_clone_Rc2x")

  // remove field
  collection.fields.removeById("_clone_g60d")

  // remove field
  collection.fields.removeById("_clone_MzMm")

  // add field
  collection.fields.addAt(1, new Field({
    "hidden": false,
    "id": "_clone_wkyR",
    "name": "approved",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "bool"
  }))

  // add field
  collection.fields.addAt(2, new Field({
    "hidden": false,
    "id": "_clone_Cpqe",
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
    "id": "_clone_vOmJ",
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
    "id": "_clone_6Ug9",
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
    "id": "_clone_Bj94",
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
    "id": "_clone_yYdV",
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
    "id": "_clone_W6Z0",
    "name": "email",
    "onlyDomains": null,
    "presentable": false,
    "required": true,
    "system": true,
    "type": "email"
  }))

  // add field
  collection.fields.addAt(8, new Field({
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

  // add field
  collection.fields.addAt(9, new Field({
    "hidden": false,
    "id": "_clone_iWON",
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
    "viewQuery": "select \n  user_access.id as id,\n  user_access.approved,\n  user_access.`approvedAt`,\n  user_access.`approvedBy`,\n  user_access.created,\n  user_access.role,\n  user_access.`rejectionReason`,\n  users.email,\n  users.email as userId,\n  users.verified\n  from user_access\nleft join users on users.id = user_access.user"
  }, collection)

  // add field
  collection.fields.addAt(1, new Field({
    "hidden": false,
    "id": "_clone_aztt",
    "name": "approved",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "bool"
  }))

  // add field
  collection.fields.addAt(2, new Field({
    "hidden": false,
    "id": "_clone_WKc7",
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
    "id": "_clone_JOqJ",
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
    "id": "_clone_QiTC",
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
    "id": "_clone_vpnQ",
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
    "id": "_clone_zjzl",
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
    "id": "_clone_Rc2x",
    "name": "email",
    "onlyDomains": null,
    "presentable": false,
    "required": true,
    "system": true,
    "type": "email"
  }))

  // add field
  collection.fields.addAt(8, new Field({
    "exceptDomains": null,
    "hidden": false,
    "id": "_clone_g60d",
    "name": "userId",
    "onlyDomains": null,
    "presentable": false,
    "required": true,
    "system": true,
    "type": "email"
  }))

  // add field
  collection.fields.addAt(9, new Field({
    "hidden": false,
    "id": "_clone_MzMm",
    "name": "verified",
    "presentable": false,
    "required": false,
    "system": true,
    "type": "bool"
  }))

  // remove field
  collection.fields.removeById("_clone_wkyR")

  // remove field
  collection.fields.removeById("_clone_Cpqe")

  // remove field
  collection.fields.removeById("_clone_vOmJ")

  // remove field
  collection.fields.removeById("_clone_6Ug9")

  // remove field
  collection.fields.removeById("_clone_Bj94")

  // remove field
  collection.fields.removeById("_clone_yYdV")

  // remove field
  collection.fields.removeById("_clone_W6Z0")

  // remove field
  collection.fields.removeById("relation1689669068")

  // remove field
  collection.fields.removeById("_clone_iWON")

  return app.save(collection)
})

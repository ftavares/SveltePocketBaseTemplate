/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_3857346920");

  return app.delete(collection);
}, (app) => {
  const collection = new Collection({
    "createRule": null,
    "deleteRule": null,
    "fields": [
      {
        "cascadeDelete": false,
        "collectionId": "pbc_2479493917",
        "hidden": false,
        "id": "relation2464572365",
        "maxSelect": 1,
        "minSelect": 0,
        "name": "iwd",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "relation"
      },
      {
        "hidden": false,
        "id": "_clone_PcC6",
        "name": "approved",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "bool"
      },
      {
        "hidden": false,
        "id": "_clone_bCju",
        "max": "",
        "min": "",
        "name": "approvedAt",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "date"
      },
      {
        "cascadeDelete": false,
        "collectionId": "_pb_users_auth_",
        "hidden": false,
        "id": "_clone_VYcf",
        "maxSelect": 1,
        "minSelect": 0,
        "name": "approvedBy",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "relation"
      },
      {
        "hidden": false,
        "id": "_clone_PZ7N",
        "name": "created",
        "onCreate": true,
        "onUpdate": false,
        "presentable": false,
        "system": false,
        "type": "autodate"
      },
      {
        "hidden": false,
        "id": "_clone_FbyT",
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
      },
      {
        "autogeneratePattern": "",
        "hidden": false,
        "id": "_clone_AdlP",
        "max": 0,
        "min": 0,
        "name": "rejectionReason",
        "pattern": "",
        "presentable": false,
        "primaryKey": false,
        "required": false,
        "system": false,
        "type": "text"
      },
      {
        "exceptDomains": null,
        "hidden": false,
        "id": "_clone_SYbB",
        "name": "email",
        "onlyDomains": null,
        "presentable": false,
        "required": true,
        "system": true,
        "type": "email"
      },
      {
        "autogeneratePattern": "",
        "hidden": false,
        "id": "text3208210256",
        "max": 0,
        "min": 0,
        "name": "id",
        "pattern": "^[a-z0-9]+$",
        "presentable": false,
        "primaryKey": true,
        "required": true,
        "system": true,
        "type": "text"
      },
      {
        "hidden": false,
        "id": "_clone_yIPU",
        "name": "verified",
        "presentable": false,
        "required": false,
        "system": true,
        "type": "bool"
      }
    ],
    "id": "pbc_3857346920",
    "indexes": [],
    "listRule": "",
    "name": "user_access_full",
    "system": false,
    "type": "view",
    "updateRule": null,
    "viewQuery": "select \n  user_access.id as iwd,\n  user_access.approved,\n  user_access.`approvedAt`,\n  user_access.`approvedBy`,\n  user_access.created,\n  user_access.role,\n  user_access.`rejectionReason`,\n  users.email,\n  users.id as id,\n  users.verified\n  from user_access\nleft join users on users.id = user_access.user",
    "viewRule": ""
  });

  return app.save(collection);
})

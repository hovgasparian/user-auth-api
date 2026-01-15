import { DataTypes } from "sequelize";

export async function up(queryInterface) {
  await queryInterface.addColumn("users", "isBlocked", {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  });
}

export async function down(queryInterface) {
  await queryInterface.removeColumn("users", "isBlocked");
}

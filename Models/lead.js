import { DataTypes } from "sequelize";
import { sequelize } from "../Utils/db.js";

const Lead = sequelize.define(
  "Lead",
  {
    // 🔑 Primary Key
    leadId: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    // 🧾 Lead Name
    leadName: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    // 📦 Dynamic attributes (multiple values, flexible)
    // Example:
    // { phone, email, source, notes, budget, location }
    attributes: {
      type: DataTypes.JSONB, // best for PostgreSQL
      allowNull: false,
      defaultValue: {},
    },

    // 🔁 Repeated / Duplicate Lead Flag ✅ NEW
    isRepeated: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

    // 🚨 Priority flag
    isPriority: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

    // 🔄 Lead Status
    leadStatus: {
      type: DataTypes.ENUM(
        "initiated",
        "in_touch",
        "completed",
        "dead"
      ),
      allowNull: false,
      defaultValue: "initiated",
    },
  },
  {
    tableName: "leads",
    timestamps: true, // createdAt & updatedAt
  }
);

export default Lead;

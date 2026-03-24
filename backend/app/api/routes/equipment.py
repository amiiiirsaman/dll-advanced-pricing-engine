from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional

router = APIRouter()

EQUIPMENT = [
    {"equip_id": "E001", "name": "John Deere 8R Tractor",           "manufacturer": "John Deere",          "asset_class": "Agricultural Machinery",  "useful_life_yrs": 15, "residual_benchmark": 0.42},
    {"equip_id": "E002", "name": "Caterpillar 320 Excavator",       "manufacturer": "Caterpillar",          "asset_class": "Heavy Construction",      "useful_life_yrs": 12, "residual_benchmark": 0.38},
    {"equip_id": "E003", "name": "Siemens MAGNETOM MRI Scanner",    "manufacturer": "Siemens Healthineers", "asset_class": "Medical Imaging",         "useful_life_yrs": 10, "residual_benchmark": 0.25},
    {"equip_id": "E004", "name": "HPE ProLiant DL380 Server Rack",  "manufacturer": "HPE",                  "asset_class": "IT Infrastructure",       "useful_life_yrs": 5,  "residual_benchmark": 0.20},
    {"equip_id": "E005", "name": "Kenworth T680 Semi-Truck",        "manufacturer": "Kenworth",             "asset_class": "Commercial Transport",    "useful_life_yrs": 10, "residual_benchmark": 0.35},
    {"equip_id": "E006", "name": "SMA Sunny Tripower Solar Array",  "manufacturer": "SMA Solar",            "asset_class": "Renewable Energy",        "useful_life_yrs": 25, "residual_benchmark": 0.30},
    {"equip_id": "E007", "name": "Canon varioPRINT Production Press","manufacturer": "Canon",               "asset_class": "Production Print",        "useful_life_yrs": 7,  "residual_benchmark": 0.22},
    {"equip_id": "E008", "name": "AGCO Fendt 900 Combine",          "manufacturer": "AGCO",                 "asset_class": "Agricultural Machinery",  "useful_life_yrs": 12, "residual_benchmark": 0.40},
    {"equip_id": "E009", "name": "Komatsu PC360 Excavator",         "manufacturer": "Komatsu",              "asset_class": "Heavy Construction",      "useful_life_yrs": 12, "residual_benchmark": 0.36},
    {"equip_id": "E010", "name": "GE Voluson E10 Ultrasound",       "manufacturer": "GE Healthcare",        "asset_class": "Medical Imaging",         "useful_life_yrs": 8,  "residual_benchmark": 0.28},
]


class EquipmentCreate(BaseModel):
    name: str
    manufacturer: str
    asset_class: str
    useful_life_yrs: int = 10
    residual_benchmark: float = 0.25


@router.get("/")
def list_equipment():
    return EQUIPMENT


@router.post("/")
def create_equipment(equipment: EquipmentCreate):
    """Create a new equipment item."""
    max_id = max(int(e["equip_id"][1:]) for e in EQUIPMENT)
    new_id = f"E{max_id + 1:03d}"
    
    new_equipment = {
        "equip_id": new_id,
        "name": equipment.name,
        "manufacturer": equipment.manufacturer,
        "asset_class": equipment.asset_class,
        "useful_life_yrs": equipment.useful_life_yrs,
        "residual_benchmark": equipment.residual_benchmark,
    }
    
    EQUIPMENT.append(new_equipment)
    return new_equipment

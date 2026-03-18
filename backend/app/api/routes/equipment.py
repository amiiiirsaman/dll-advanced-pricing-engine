from fastapi import APIRouter
router = APIRouter()

EQUIPMENT = [
    {"equip_id": "E001", "name": "John Deere 8R Tractor",           "manufacturer": "John Deere",          "asset_class": "Agricultural Machinery",  "residual_benchmark": 0.42},
    {"equip_id": "E002", "name": "Caterpillar 320 Excavator",       "manufacturer": "Caterpillar",          "asset_class": "Heavy Construction",      "residual_benchmark": 0.38},
    {"equip_id": "E003", "name": "Siemens MAGNETOM MRI Scanner",    "manufacturer": "Siemens Healthineers", "asset_class": "Medical Imaging",         "residual_benchmark": 0.25},
    {"equip_id": "E004", "name": "HPE ProLiant DL380 Server Rack",  "manufacturer": "HPE",                  "asset_class": "IT Infrastructure",       "residual_benchmark": 0.20},
    {"equip_id": "E005", "name": "Kenworth T680 Semi-Truck",        "manufacturer": "Kenworth",             "asset_class": "Commercial Transport",    "residual_benchmark": 0.35},
    {"equip_id": "E006", "name": "SMA Sunny Tripower Solar Array",  "manufacturer": "SMA Solar",            "asset_class": "Renewable Energy",        "residual_benchmark": 0.30},
    {"equip_id": "E007", "name": "Canon varioPRINT Production Press","manufacturer": "Canon",               "asset_class": "Production Print",        "residual_benchmark": 0.22},
    {"equip_id": "E008", "name": "AGCO Fendt 900 Combine",          "manufacturer": "AGCO",                 "asset_class": "Agricultural Machinery",  "residual_benchmark": 0.40},
    {"equip_id": "E009", "name": "Komatsu PC360 Excavator",         "manufacturer": "Komatsu",              "asset_class": "Heavy Construction",      "residual_benchmark": 0.36},
    {"equip_id": "E010", "name": "GE Voluson E10 Ultrasound",       "manufacturer": "GE Healthcare",        "asset_class": "Medical Imaging",         "residual_benchmark": 0.28},
]

@router.get("/")
def list_equipment():
    return EQUIPMENT

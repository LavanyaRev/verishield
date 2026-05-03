import openvino as ov
#Initia;ise the runtime core
core = ov.Core()

devices = core.available_devices
print(f"Available Devices: {devices}")

for device in devices:
    full_name = core.get_property(device, "FULL_DEVICE_NAME")
    print(f"Device :{device} | full name: {full_name}" )
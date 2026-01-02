function validate(
  regionCode,
  lineVoltage,
  mapNo,
  cktNo,
  lineName,
  system,
  selectedGrids
) {
  let errors = false;
  if (selectedGrids?.length === 0) {
    errors = "Please select a Grid";
    return errors;
  } else if (!regionCode) {
    errors = "Region Code is required";
    return errors;
  } else if (!lineVoltage.toString()) {
    errors = "Line Voltage is required";
    return errors;
  } else if (!mapNo) {
    errors = "Map No is required";
    return errors;
  } else if (/\s/.test(mapNo)) {
    errors = "Map Number must not contain spaces";
    return errors;
  } else if (!cktNo || cktNo?.length < 4) {
    errors = "Circuit Number must be atleast 4 characters";
    return errors;
  } else if (/\s/.test(cktNo)) {
    errors = "Circuit Number must not contain spaces";
    return errors;
  } else if (!lineName) {
    errors = "Line Name is required";
    return errors;
  } else if (!system) {
    errors = "System is required";
    return errors;
  } else {
    return errors;
  }
}

export default validate;

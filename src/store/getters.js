const getters = {
  sidebar: (state) => state.app.sidebar,
  size: (state) => state.app.size,
  device: (state) => state.app.device,
  token: (state) => state.user.token,
  avatar: (state) => state.user.avatar,
  name: (state) => state.user.name,
  project_id: (state) => state.user.project_id,
  introduction: (state) => state.user.introduction,
  roles: (state) => state.user.roles,
  permission_routes: (state) => state.permission.routes,
  // calculationBlur: (state) => state.parameters.calculationBlur,
  errorLogs: (state) => state.errorLog.logs,
  parameters: (state) => state.parametersNew.parameters,
  parametersR: (state) => state.parametersNew.parametersR,
  derivedParameters: (state) => state.derivedParameters.parameters,
};
export default getters;

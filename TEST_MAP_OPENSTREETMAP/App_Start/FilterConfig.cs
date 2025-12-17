using System.Web;
using System.Web.Mvc;

namespace TEST_MAP_OPENSTREETMAP
{
    public class FilterConfig
    {
        public static void RegisterGlobalFilters(GlobalFilterCollection filters)
        {
            filters.Add(new HandleErrorAttribute());
        }
    }
}
